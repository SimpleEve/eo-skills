#!/usr/bin/env python3
"""eo-desk：读项目文件、git 与 T3 会话库，生成观测台页面。只读，不调模型。

用法：
  desk.py                 生成一次
  desk.py --watch         按配置的间隔一直重算（默认 30 秒）
  desk.py --emit-json     只输出本机数据（给远端机器经 ssh 调用）
  desk.py --autostart on  macOS：登录后自动常驻刷新，挂了自动拉起（off 撤掉并停止）
配置：~/.eo-skills/desk/config.json（首次运行自动写默认值）
"""
import argparse, datetime as dt, json, os, re, sqlite3, subprocess, sys, time
from pathlib import Path

HOME = Path.home()
CONF = HOME / ".eo-skills" / "desk" / "config.json"
TEMPLATE = Path(__file__).resolve().parent.parent / "assets" / "desk.html"
DEFAULT_CONF = {
    "roots": ["~/projects"],
    "t3": ["~/.t3extend/userdata", "~/.t3/userdata"],
    "remotes": [],
    "out": "~/.eo-skills/desk/index.html",
    "refresh": 30,
    "stale_days": 14,
}
DONE_STATUS = {"archived", "superseded", "cancelled", "abandoned"}
ASK_TYPES = ("拍板", "转告", "验收", "动手")


def now():
    return time.time()


def age_days(ts):
    return None if ts is None else round((now() - ts) / 86400, 1)


def iso_ts(s):
    try:
        return dt.datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()
    except Exception:
        return None


def git(root, *args):
    try:
        return subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, timeout=20).stdout.strip()
    except Exception:
        return ""


def git_ts(root, *args):
    out = git(root, "log", "-1", "--format=%ct", *args)
    return int(out) if out.isdigit() else None


def frontmatter(text):
    m = re.match(r"---\n(.*?)\n---", text, re.S)
    out = {}
    if m:
        for line in m.group(1).splitlines():
            if line[:1] in (" ", "\t", "#") or ":" not in line:
                continue
            k, _, v = line.partition(":")
            out[k.strip()] = v.split("  #")[0].strip().strip('"')
    return out


def numbers(spec):
    """'12 13 59-70' → {12, 13, 59..70}"""
    out = set()
    for tok in re.findall(r"\d+\s*[-–]\s*\d+|\d+", spec or ""):
        if re.search(r"[-–]", tok):
            a, b = [int(x) for x in re.split(r"\s*[-–]\s*", tok)]
            out.update(range(a, b + 1))
        else:
            out.add(int(tok))
    return out


# ---------- 项目布局 ----------

def layout(root):
    if (root / "eo").is_dir():
        return {"kind": "eo", "changes": root / "eo/changes", "plan": root / "eo/docs/milestones.md",
                "backlog_md": root / "eo/backlog.md", "cards": None}
    if (root / "eo-doc").is_dir():
        return {"kind": "eo-doc", "changes": root / "eo-doc/changes", "plan": root / "eo-doc/milestones.md",
                "backlog_md": root / "eo-doc/backlog.md", "cards": root / "eo-doc/vault/backlog"}
    return None


# ---------- 路线图 ----------

def parse_plan(path):
    if not path or not path.is_file():
        return None
    text = path.read_text(errors="ignore")
    plan = {"lanes": [], "stages": [], "goal": ""}
    for m in re.finditer(r"^## (.+?)\n(.*?)(?=^## |\Z)", text, re.S | re.M):
        head, body = m.group(1).strip(), m.group(2)
        if head == "终态":
            plan["goal"] = body.strip().splitlines()[0] if body.strip() else ""
            continue
        if head == "泳道":
            for row in re.findall(r"^\|(.+)\|\s*$", body, re.M):
                cells = [c.strip() for c in row.split("|")]
                if len(cells) < 2 or set(cells[0]) <= set("-: ") or cells[0] == "泳道":
                    continue
                plan["lanes"].append({"name": cells[0], "changes": sorted(numbers(cells[1])),
                                      "tags": (cells[2].split() if len(cells) > 2 else [])})
            continue
        hm = re.match(r"(.+?)[：:]\s*(.+?)\s*[（(]([^）)]*)[）)]\s*$", head)
        sid, name, status = (hm.group(1), hm.group(2), hm.group(3)) if hm else (head, head, "")
        st = {"id": sid.strip(), "name": name.strip(), "status": status.strip(), "time": "", "goal": "",
              "changes": set(), "exits": []}
        in_exit = False
        for line in body.splitlines():
            km = re.match(r"^- (时间|验收画面|change|出口|依赖)[：:]?\s*(.*)$", line)
            if km:
                key, val = km.groups()
                in_exit = key == "出口"
                if key == "时间":
                    st["time"] = val
                elif key == "验收画面":
                    st["goal"] = val
                elif key == "change":
                    st["changes"] |= numbers(val)
                continue
            em = re.match(r"^\s+- \[([ xX])\]\s*(.+)$", line)
            if in_exit and em:
                raw = em.group(2).strip()
                note = ""
                if "——" in raw:
                    raw, note = [s.strip() for s in raw.split("——", 1)]
                refs = [int(x) for x in re.findall(r"#(\d+)", raw)]
                bl = re.search(r"backlog\s+([^\s）)]+)", raw)
                title = re.sub(r"\s*[（(][^）)]*(#\d+|backlog)[^）)]*[）)]", "", raw).strip()
                you = None
                ym = re.match(r"等你[·・]?(拍板|转告|验收|动手)?[：:]\s*(.+)", note)
                if ym:
                    you = {"type": ym.group(1) or "拍板", "text": ym.group(2)}
                st["exits"].append({"done": em.group(1) != " ", "title": title, "changes": refs,
                                    "backlog": bl.group(1) if bl else None, "note": "" if you else note, "you": you})
                st["changes"].update(refs)
        st["changes"] = sorted(st["changes"])
        plan["stages"].append(st)
    return plan


# ---------- change ----------

def verdict(path):
    """读报告头部的结论：pass / fail / None"""
    try:
        lines = path.read_text(errors="ignore").splitlines()[:30]
    except Exception:
        return None
    for line in lines:
        if re.search(r"结论|summary|verdict", line, re.I) or re.search(r"不通过|通过", line):
            if re.search(r"不通过|有保留|未通过|FAIL", line, re.I):
                return "fail"
            if re.search(r"通过|PASS", line, re.I):
                return "pass"
    return None


def read_change(root, d, stale_days):
    text = (d / "change.md").read_text(errors="ignore")
    fm = frontmatter(text)
    m = re.match(r"(\d+)", d.name)
    seq = int(m.group(1)) if m else None
    slug = fm.get("id") or (d.name.split("-", 1)[1] if "-" in d.name else d.name)
    arts = {p.stem for p in d.glob("*.md")}
    status = fm.get("status", "")
    it = {"kind": "change", "seq": seq, "slug": slug, "title": fm.get("title") or slug, "status": status,
          "type": fm.get("type", ""), "date": (fm.get("created") or "")[5:10]}
    if status in DONE_STATUS:
        it["state"] = "done"
        it["stages"] = ["done", "done", "done" if "test" in arts else "skip", "done" if "review" in arts else "skip",
                        "done" if "acceptance" in arts else "skip", "done"]
        return it
    last_fix = git_ts(root, "--fixed-strings", "--grep=[%s]" % slug)
    last_dir = git_ts(root, "--", str(d))
    last = last_fix or last_dir  # 目录提交可能只是搬家（迁移），有带前缀的提交就以它为准
    tv = verdict(d / "test.md") if "test" in arts else None
    rv = verdict(d / "review.md") if "review" in arts else None
    review_ts = git_ts(root, "--", str(d / "review.md")) if "review" in arts else None
    fixed_after_review = bool(rv == "fail" and last_fix and review_ts and last_fix > review_ts + 60)
    s = ["todo"] * 6
    nxt = "实施中"
    if status in ("draft", "proposed"):
        s[0], nxt = "cur", "方案待确认"
    else:
        s[0] = "done"
        s[1] = "done" if ("test" in arts or "review" in arts) else "cur"
        if "test" in arts:
            s[2] = "fail" if tv == "fail" else "done"
        elif "review" in arts:
            s[2] = "skip"
        if "review" in arts:
            s[3] = "cur" if fixed_after_review else ("fail" if rv == "fail" else "done")
        if s[2] == "fail":
            nxt = "测试没过，派修复"
        if s[3] == "fail":
            nxt = "审查没过，派修复"
        elif s[3] == "cur":
            nxt = "修复已提交，派复审"
        gates_ok = "fail" not in s[2:4] and "cur" not in s[1:4] and ("test" in arts or "review" in arts)
        if gates_ok or status == "awaiting-human":
            s[4] = "wait"
            nxt = "等验收"
    idle = age_days(last)
    it.update(stages=s, next=nxt, idle=idle, state="doing")
    if idle is not None and idle > stale_days:
        at = ["方案", "实施", "测试", "审查", "验收", "归档"][next((i for i, x in enumerate(s) if x != "done"), 5)]
        it.update(state="stuck", next="收尾还是放弃", status_text="停在%s，%d 天没动" % (at, idle))
    elif "fail" in s[2:4] and idle is not None and idle > 3:
        it["you"] = {"type": "拍板", "text": "%d 天没人修：派修复还是暂缓" % idle}
    elif s[0] == "cur" and idle is not None and idle > 2:
        it["you"] = {"type": "拍板", "text": "确认方案"}
    elif s[4] == "wait":
        it["you"] = {"type": "验收", "text": "验收 #%s" % seq}
    return it


def read_changes(root, lay, stale_days):
    out = []
    if not lay or not lay["changes"].is_dir():
        return out
    for d in sorted(lay["changes"].iterdir()):
        if d.is_dir() and re.match(r"\d+", d.name) and (d / "change.md").is_file():
            try:
                out.append(read_change(root, d, stale_days))
            except Exception as e:
                out.append({"kind": "change", "seq": None, "title": d.name, "state": "doing", "stages": ["todo"] * 6,
                            "next": "读不了：%s" % e})
    return out


# ---------- backlog ----------

def read_backlog(lay):
    out = []
    if not lay:
        return out
    cards = lay.get("cards")
    if cards and cards.is_dir():
        for p in sorted(cards.glob("*.md")):
            fm = frontmatter(p.read_text(errors="ignore"))
            if fm.get("status", "backlog") not in ("backlog", ""):
                continue
            tags = re.findall(r"[^\s,\[\]]+", fm.get("tags", ""))
            out.append({"id": p.stem, "title": fm.get("title") or p.stem, "tags": [t for t in tags if t != "eo-backlog"],
                        "date": (fm.get("created") or p.stem[:10])[5:10]})
    md = lay.get("backlog_md")
    if md and md.is_file() and not (cards and cards.is_dir()):
        for i, line in enumerate(md.read_text(errors="ignore").splitlines()):
            m = re.match(r"^\s*-\s*(?:\[ \]\s*)?(?:\[([\w.-]+)\]\s*)?(.+)$", line)
            if m and not line.strip().startswith("- [x]"):
                out.append({"id": m.group(1) or "L%d" % i, "title": m.group(2).strip()[:120],
                            "tags": re.findall(r"#([\w-]+)", line), "date": ""})
    return out


# ---------- T3 会话 ----------

EMO = r"(?:[\u2190-\u2BFF\U0001F000-\U0001FAFF]\uFE0F?[ \t]*)?"  # 标题和条目前可带一个 emoji
ASK_HEAD = re.compile(r"^[ \t]*(?:#{1,4}[ \t]*)?" + EMO + r"\**[ \t]*" + EMO + r"需?要你做的\**[ \t]*[:：]?[ \t]*\**[ \t]*$", re.M)
ASK_ITEM = re.compile(r"^ ?(?:[-*]|\d+[.、])[ \t]*" + EMO + r"\**" + EMO + r"[\[【]?(拍板|转告|验收|动手)?[\]】]?\**[ \t]*[·・：:]?[ \t]*(.+)")
ASK_SUB = re.compile(r"^[ \t]{2,}(?:[-*][ \t]*)?" + EMO + r"(背景|推荐)[：:][ \t]*(.+)")


def parse_asks(text):
    """回复里的「要你做的」块 → [{type, text, bg, rec}]；写了「不需要你做什么」→ 'none'。格式见 eo-shared/reply-contract.md §1"""
    text = text or ""
    asks = []
    m = ASK_HEAD.search(text)
    if m:
        gap = False
        for line in text[m.end():].splitlines()[1:]:
            if not line.strip():
                gap = True
                continue
            it = ASK_ITEM.match(line)
            if it and (it.group(1) or not gap):
                # 没写类型的旧写法只认紧跟标题、中间没空行的条目
                asks.append({"type": it.group(1) or "拍板", "text": re.sub(r"\*\*", "", it.group(2)).strip()[:120]})
                continue
            sub = ASK_SUB.match(line)
            if asks and sub:
                asks[-1]["bg" if sub.group(1) == "背景" else "rec"] = re.sub(r"\*\*", "", sub.group(2)).strip()[:120]
            elif asks and line[:2].isspace():
                continue
            else:
                break
    if asks:
        return asks
    return "none" if re.search(r"不需要你做什么|没有需要你裁决", text) else []


REC = re.compile(r"\s*(?:\(Recommended\)|（推荐）|\(推荐\))\s*")


def pending_cards(con, tid):
    """这个会话里还没答的提问卡片（AskUserQuestion / request_user_input）→ [{type, text, rec, card}]"""
    try:
        rows = con.execute(
            "select t.payload_json from orchestration_v2_projection_runtime_requests r "
            "join orchestration_v2_projection_turn_items t on t.node_id = r.node_id "
            "where r.thread_id=? and r.kind='user_input' and r.resolved_at is null "
            "and r.status not in ('resolved','cancelled') "
            "and json_extract(t.payload_json,'$.type')='user_input_request'", (tid,)).fetchall()
    except sqlite3.Error:
        return []  # 老版本 T3 库没有这两张表
    out = []
    for (pj,) in rows:
        for q in json.loads(pj).get("questions") or []:
            rec = next((o.get("label", "") for o in q.get("options") or [] if REC.search(o.get("label", ""))), "")
            out.append({"type": "拍板", "text": (q.get("question") or q.get("header") or "").strip()[:120],
                        "rec": REC.sub("", rec)[:120], "card": True})
    return out


def snippet(text):
    for line in (text or "").splitlines():
        s = re.sub(r"[*`#>]|\[([^\]]*)\]\([^)]*\)", r"\1", line).strip(" -")
        if len(s) > 4:
            return s[:110]
    return ""


def scan_t3(base):
    base = Path(os.path.expanduser(base))
    db = base / "statev2.sqlite"
    if not db.is_file():
        return None
    try:
        return _scan_t3(base, db)
    except Exception as e:
        sys.stderr.write("读不了 %s：%s\n" % (db, e))
        return None


def _open_ro(db):
    for q in ("mode=ro", "immutable=1"):
        try:
            con = sqlite3.connect("file:%s?%s" % (db, q), uri=True, timeout=10)
            con.execute("select 1 from projection_projects limit 1")
            return con
        except sqlite3.Error:
            continue
    raise sqlite3.OperationalError("unable to open database file")


def _scan_t3(base, db):
    env = (base / "environment-id").read_text().strip() if (base / "environment-id").is_file() else ""
    scheme = "t3extend" if ".t3extend" in str(base) else "t3code"
    con = _open_ro(db)
    projects = {}
    for pid, title, ws in con.execute("select project_id, title, workspace_root from projection_projects where deleted_at is null"):
        projects[pid] = {"title": title, "root": ws}
    threads = []
    q = ("select thread_id, project_id, payload_json from orchestration_v2_projection_threads where deleted_at is null "
         "and json_extract(payload_json,'$.settledAt') is null and json_extract(payload_json,'$.archivedAt') is null "
         "and json_extract(payload_json,'$.lineage.parentThreadId') is null")
    for tid, pid, payload in con.execute(q):
        p = json.loads(payload)
        row = con.execute("select json_extract(payload_json,'$.text'), created_at from orchestration_v2_projection_messages "
                          "where thread_id=? and role='assistant' order by created_at desc limit 1", (tid,)).fetchone()
        text, at = (row or ("", p.get("updatedAt")))
        ts = iso_ts(at or p.get("updatedAt") or "")
        cards = pending_cards(con, tid)
        if ts and now() - ts > 30 * 86400 and not cards:
            continue
        parsed = parse_asks(text)
        threads.append({"id": tid, "project": pid, "title": p.get("title") or "(无标题)",
                        "link": "%s://threads/%s/%s" % (scheme, env, tid), "days": age_days(ts),
                        "snippet": snippet(text), "asks": cards + ([] if parsed == "none" else parsed),
                        "nothing": parsed == "none" and not cards})
    con.close()
    return {"env": env, "projects": projects, "threads": threads}


# ---------- 组装一个项目 ----------

PALETTE = ["teal", "purple", "coral", "green", "pink", "ice", "blue", "amber"]


def lane_of_tags(lanes, tags):
    best, score = None, 0
    for i, l in enumerate(lanes):
        n = len(set(l["tags"]) & set(tags))
        if n > score:
            best, score = i, n
    return best


def build_project(root, name, machine, threads, conf):
    lay = layout(root)
    plan = parse_plan(lay["plan"]) if lay else None
    changes = read_changes(root, lay, conf["stale_days"])
    backlog = read_backlog(lay)
    lanes = [{"id": "l%d" % i, "name": l["name"], "color": PALETTE[i % len(PALETTE)]} for i, l in enumerate(plan["lanes"])] if plan else []
    other = {"id": "other", "name": "未分泳道" if lanes else "全部", "color": "idle"}
    lane_by_seq = {}
    if plan:
        for i, l in enumerate(plan["lanes"]):
            for s in l["changes"]:
                lane_by_seq[s] = "l%d" % i
    items = []
    by_seq = {c["seq"]: c for c in changes if c.get("seq") is not None}
    stages = plan["stages"] if plan else []
    cur = next((s for s in stages if s["status"].startswith("进行")), None) or next((s for s in stages if not s["status"].startswith("完成")), None)
    stage_of_seq = {}
    for s in stages:
        for n in s["changes"]:
            stage_of_seq.setdefault(n, s["id"])
    used_backlog = set()
    for c in changes:
        c["lane"] = lane_by_seq.get(c.get("seq"), "other")
        c["ms"] = stage_of_seq.get(c.get("seq"))
        items.append(c)
    order = 0
    for s in stages:
        future = cur is not None and stages.index(s) > stages.index(cur)
        for e in s["exits"]:
            if e["backlog"]:
                used_backlog.add(e["backlog"])
            if e["done"]:
                continue
            target = by_seq.get(e["changes"][0]) if e["changes"] else None
            if target is not None and target["state"] == "done":
                continue
            if s is cur:
                order += 1
            if target is not None:
                if s is cur and target["state"] == "doing":
                    target["order"] = order
                if e["note"]:
                    target["next"] = e["note"]
                if e["you"]:
                    target["you"] = e["you"]
                continue
            bl = next((b for b in backlog if b["id"] == e["backlog"]), None)
            lane = "other"
            if bl and plan:
                k = lane_of_tags(plan["lanes"], bl["tags"])
                lane = "l%d" % k if k is not None else "other"
            items.append({"kind": "exit", "title": e["title"], "lane": lane, "ms": s["id"],
                          "state": "next" if s is cur else ("later" if future else "next"),
                          "order": order if s is cur else None, "next": e["note"] or "开 change", "you": e["you"],
                          "date": (bl or {}).get("date", "")})
    for b in backlog:
        if b["id"] in used_backlog:
            continue
        k = lane_of_tags(plan["lanes"], b["tags"]) if plan else None
        items.append({"kind": "backlog", "title": b["title"], "lane": "l%d" % k if k is not None else "other",
                      "state": "backlog", "date": b["date"]})
    if any(i["lane"] == "other" for i in items):
        lanes.append(other)
    sessions = sorted(threads, key=lambda t: -(t["days"] or 0))
    for t in sessions:
        for a in t["asks"]:
            items.append({"kind": "session", "title": t["title"], "lane": None, "state": "you", "you": a, "link": t["link"],
                          "days": t["days"]})
    st_out = []
    for s in stages:
        ch = [by_seq[n] for n in s["changes"] if n in by_seq]
        loose = [e for e in s["exits"] if not (e["changes"] and e["changes"][0] in by_seq)]
        exits_open = [e for e in loose if not e["done"]]
        st_out.append({"id": s["id"], "name": s["name"], "status": s["status"], "time": s["time"], "goal": s["goal"],
                       "current": s is cur, "done": sum(1 for c in ch if c["state"] == "done") + sum(1 for e in loose if e["done"]),
                       "doing": sum(1 for c in ch if c["state"] == "doing"),
                       "stuck": sum(1 for c in ch if c["state"] == "stuck"),
                       "todo": len(exits_open), "total": len(ch) + len(loose)})
    last = git_ts(root)
    return {"key": project_key(machine, root), "name": name, "machine": machine,
            "root": str(root).replace(str(HOME), "~"), "layout": lay["kind"] if lay else None,
            "hasPlan": bool(stages), "goal": plan["goal"] if plan else "", "stages": st_out, "lanes": lanes,
            "items": items, "sessions": sessions, "lastDays": age_days(last)}


def is_project(d):
    if d.name in ("tmp", "node_modules") or d.name.startswith(".") or (d / ".git").is_file():
        return False  # tmp/eo 是可丢弃目录；.git 是文件 = 另一个仓库的 worktree
    eo, old = d / "eo", d / "eo-doc"
    return (eo.is_dir() and any((eo / x).exists() for x in ("changes", "docs", "backlog.md"))) or \
           (old.is_dir() and any((old / x).exists() for x in ("changes", "milestones.md")))


def discover(conf):
    roots = []
    for r in conf["roots"]:
        base = Path(os.path.expanduser(r))
        if not base.is_dir():
            continue
        for d in sorted(base.iterdir()):
            if not d.is_dir() or d.name.startswith(".") or (d / ".git").is_file():
                continue
            if is_project(d):
                roots.append(d)
            else:
                roots += [s for s in sorted(d.iterdir()) if s.is_dir() and is_project(s)]
    return roots


def project_key(machine, root):
    return re.sub(r"[^\w-]+", "-", "%s-%s" % (machine, str(root).replace(str(HOME), ""))).strip("-")


def scan_machine(conf, machine):
    t3 = [x for x in (scan_t3(b) for b in conf["t3"]) if x]
    threads_by_root, titles = {}, {}
    for t in t3:
        for th in t["threads"]:
            p = t["projects"].get(th["project"], {"title": "No project", "root": ""})
            root = os.path.realpath(os.path.expanduser(p["root"] or "")) if p["root"] else "(none)"
            threads_by_root.setdefault(root, []).append(th)
            titles.setdefault(root, p["title"])
    out = []
    seen = set()
    for root in discover(conf):
        rp = os.path.realpath(root)
        seen.add(rp)
        th = [x for r, ts in threads_by_root.items() if r == rp or r.startswith(rp + os.sep) for x in ts]
        out.append(build_project(root, titles.get(rp) or root.name, machine, th, conf))
    for rp, ths in threads_by_root.items():
        if any(rp == s or rp.startswith(s + os.sep) for s in seen):
            continue
        name = titles.get(rp) or Path(rp).name
        if "scratch" in rp or rp == "(none)":
            name = "零散会话"
        out.append({"key": project_key(machine, rp), "name": name, "machine": machine,
                    "root": rp.replace(str(HOME), "~"), "layout": None, "hasPlan": False, "goal": "", "stages": [],
                    "lanes": [], "items": [{"kind": "session", "title": t["title"], "lane": None, "state": "you", "you": a,
                                            "link": t["link"], "days": t["days"]} for t in ths for a in t["asks"]],
                    "sessions": sorted(ths, key=lambda t: -(t["days"] or 0)),
                    "lastDays": min([t["days"] for t in ths if t["days"] is not None] or [None])})
    names = [p["name"] for p in out]
    for p in out:
        if names.count(p["name"]) > 1:
            p["name"] = "%s · %s" % (p["name"], Path(p["root"]).name)
    return out


# ---------- 远端与输出 ----------

def scan_remote(r, cache):
    try:
        res = subprocess.run(["ssh", "-o", "ConnectTimeout=8", "-o", "BatchMode=yes", r["ssh"], "python3", "-", "--emit-json",
                              "--machine", r["name"]], input=Path(__file__).read_text(), capture_output=True, text=True, timeout=60)
        data = [p for p in json.loads(res.stdout) if p["root"] not in r.get("skip", [])]  # skip：只是同步副本的目录
        cache[r["name"]] = {"at": now(), "projects": data}
        return data, None
    except Exception as e:
        old = cache.get(r["name"])
        return (old["projects"] if old else []), "连不上 %s：%s" % (r["name"], str(e)[:80])


def load_conf():
    if not CONF.is_file():
        CONF.parent.mkdir(parents=True, exist_ok=True)
        CONF.write_text(json.dumps(DEFAULT_CONF, ensure_ascii=False, indent=2))
    conf = dict(DEFAULT_CONF)
    conf.update(json.loads(CONF.read_text()))
    return conf


def render(conf, cache):
    projects = scan_machine(conf, "本机")
    warnings = []
    for r in conf.get("remotes", []):
        data, err = scan_remote(r, cache)
        projects += data
        if err:
            warnings.append(err)
    data = {"generated": dt.datetime.now().strftime("%m-%d %H:%M:%S"), "refresh": conf["refresh"], "warnings": warnings,
            "stageNames": ["方案", "实施", "测试", "审查", "验收", "归档"], "projects": projects}
    html = TEMPLATE.read_text().replace("/*DATA*/null", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    out = Path(os.path.expanduser(conf["out"]))
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(".tmp")
    tmp.write_text(html)
    tmp.replace(out)
    return out, len(projects), warnings


LABEL = "local.eo-skills.desk"


def autostart(on):
    """macOS：用 launchd 在登录后跑 --watch，进程退出自动拉起；off 撤掉"""
    if sys.platform != "darwin":
        sys.exit("开机自启只支持 macOS；其他系统用 nohup 或 systemd")
    import plistlib, shutil
    plist = HOME / "Library" / "LaunchAgents" / (LABEL + ".plist")
    domain = "gui/%d" % os.getuid()
    subprocess.run(["launchctl", "bootout", "%s/%s" % (domain, LABEL)], capture_output=True)
    if not on:
        plist.unlink(missing_ok=True)
        print("已关闭开机自启，后台刷新已停")
        return
    subprocess.run(["pkill", "-f", "desk.py --watch"], capture_output=True)  # 手动起的那份让给 launchd
    log = Path(os.path.expanduser(load_conf()["out"])).parent / "desk.log"
    plist.parent.mkdir(parents=True, exist_ok=True)
    with open(plist, "wb") as f:
        plistlib.dump({"Label": LABEL, "ProgramArguments": [shutil.which("python3") or sys.executable,
                                                             os.path.abspath(__file__), "--watch"],
                       "RunAtLoad": True, "KeepAlive": True, "ProcessType": "Background",
                       "EnvironmentVariables": {"PATH": os.environ.get("PATH", "/usr/bin:/bin")},
                       "StandardOutPath": "/dev/null", "StandardErrorPath": str(log)}, f)
    for _ in range(10):  # 刚 bootout 时 bootstrap 可能报 I/O 错，稍等重试
        r = subprocess.run(["launchctl", "bootstrap", domain, str(plist)], capture_output=True, text=True)
        if r.returncode == 0:
            print("已开机自启：登录后自动刷新，挂了会自己拉起；错误日志 %s" % log)
            return
        time.sleep(0.5)
    sys.exit("launchctl 没装上：%s" % r.stderr.strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--watch", action="store_true")
    ap.add_argument("--emit-json", action="store_true")
    ap.add_argument("--machine", default="本机")
    ap.add_argument("--autostart", choices=["on", "off"])
    a = ap.parse_args()
    if a.autostart:
        autostart(a.autostart == "on")
        return
    if a.emit_json:
        conf = dict(DEFAULT_CONF)
        if CONF.is_file():
            conf.update(json.loads(CONF.read_text()))
        json.dump(scan_machine(conf, a.machine), sys.stdout, ensure_ascii=False)
        return
    conf = load_conf()
    cache = {}
    while True:
        t0 = now()
        out, n, warns = render(conf, cache)
        if not a.watch:
            print("%s：%d 个项目，用时 %.1f 秒%s" % (out, n, now() - t0, ("；" + "；".join(warns)) if warns else ""))
            return
        time.sleep(max(5, conf["refresh"] - (now() - t0)))


if __name__ == "__main__":
    main()

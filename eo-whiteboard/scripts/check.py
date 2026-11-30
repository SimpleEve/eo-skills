#!/usr/bin/env python3
"""校验一页 eo 白板：结构、步骤引用、消息数、敏感信息。用法：python3 check.py eo/whiteboard/<模块>.html"""
import json
import os
import re
import sys

TYPES = {"flow", "sequence", "state", "facts", "choices", "tradeoffs", "risks"}
NEEDS = {"facts": ("k", "v"), "choices": ("pick", "drop"), "tradeoffs": ("gain", "cost"), "risks": ("when", "then")}
SKIP = re.compile(r"^(%%|classDef|class\s|style\s|linkStyle|direction|end$|flowchart|graph\s)")
MSG = re.compile(r"(-->>|->>|-->|->|--x|-x|--\)|-\))")
SEQ_KW = re.compile(r"^(participant|actor|note|loop|alt|else|end|opt|par|and|rect|critical|break|activate|deactivate|autonumber|box|create|destroy)\b", re.I)
SECRET = [
    (re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b"), "IP 地址"),
    (re.compile(r"\bsk-[A-Za-z0-9_-]{8,}"), "sk- 密钥"),
    (re.compile(r"[\w.+-]+@[\w-]+\.[A-Za-z][\w.-]*"), "邮箱"),
    (re.compile(r"https?://"), "URL"),
]
SOFT = re.compile(r"(?i)\b(password|passwd|secret|api[_-]?key|bearer|private key)\b|密码|私钥")

errors, warns = [], []


def err(where, msg):
    errors.append(f"ERROR {where}: {msg}")


def warn(where, msg):
    warns.append(f"WARN  {where}: {msg}")


def flow_ids(src, where):
    ids = set()
    for raw in src.split("\n")[1:]:
        line = raw.strip()
        if not line or SKIP.match(line):
            continue
        m = re.match(r"subgraph\s+(\S+?)(\[|$)", line)
        if m:
            if not re.fullmatch(r"[A-Za-z]\w*", m.group(1)):
                err(where, f"subgraph id 要用英文开头：{m.group(1)}")
            ids.add(m.group(1))
            continue
        s = re.sub(r"\|[^|]*\|", " ", line)
        s = re.sub(r"-\.[^>]*?\.->", " --> ", s)
        s = re.sub(r"--\s[^->]+?\s-->", " --> ", s)
        s = re.sub(r"\[[^\]]*\]|\(\([^)]*\)\)|\([^)]*\)|\{[^}]*\}|\"[^\"]*\"", " ", s)
        if re.search(r"[^\x00-\x7f]", s):
            err(where, f"节点 id 要用英文，中文写进标签：{line}")
        ids.update(t for t in re.findall(r"[A-Za-z]\w*", s))
    return ids


def state_names(src, where):
    names = set()
    for raw in src.split("\n")[1:]:
        line = raw.strip()
        m = re.match(r"^([^\s:]+)\s*-->\s*([^\s:]+)\s*(?::(.*))?$", line)
        if not m:
            continue
        names.update(n for n in m.group(1, 2) if n != "[*]")
        if m.group(3) and ":" in m.group(3):
            err(where, f"状态图转移文字里不能有冒号：{line}")
    return names


def seq_messages(src):
    n = 0
    for raw in src.split("\n")[1:]:
        line = raw.strip()
        if line and not SEQ_KW.match(line) and ":" in line and MSG.search(line.split(":", 1)[0]):
            n += 1
    return n


def scan(value, where):
    if isinstance(value, dict):
        for k, v in value.items():
            scan(v, f"{where}.{k}")
    elif isinstance(value, list):
        for i, v in enumerate(value):
            scan(v, f"{where}[{i}]")
    elif isinstance(value, str):
        for pat, name in SECRET:
            hit = pat.search(value)
            if hit:
                err(where, f"疑似敏感信息（{name}）「{hit.group(0)}」，白板不写，改成「见手册 §x」")
        if SOFT.search(value):
            warn(where, f"出现密码 / 密钥字样，确认没有写出具体值：{value[:60]}")


def check_part(p, i):
    where = f"parts[{i}]（{p.get('title') or p.get('type')}）"
    t = p.get("type")
    if t not in TYPES:
        err(where, f"未知类型 {t}，只能是 {'、'.join(sorted(TYPES))}")
        return
    if t in ("flow", "sequence", "state"):
        src = p.get("mermaid") or ""
        if not src.strip():
            err(where, "缺 mermaid")
            return
        if re.search(r"^\s*(classDef|style)\s", src, re.M):
            warn(where, "不要写 classDef / style，颜色由引擎管")
    if t == "flow":
        ids = flow_ids(p["mermaid"], where)
        if len(ids) > 18:
            warn(where, f"节点约 {len(ids)} 个，超过 16 个就拆图")
        for k, s in enumerate(p.get("steps") or []):
            for nid in s.get("on") or []:
                if nid not in ids:
                    err(where, f"steps[{k}].on 引用了不存在的节点 {nid}")
        if not p.get("steps"):
            warn(where, "没有 steps，只会整张显示")
    elif t == "state":
        if "direction LR" not in p["mermaid"]:
            warn(where, "状态图建议写 direction LR")
        names = state_names(p["mermaid"], where)
        for k, s in enumerate(p.get("steps") or []):
            for nid in s.get("on") or []:
                if nid not in names:
                    err(where, f"steps[{k}].on 引用了不存在的状态 {nid}")
    elif t == "sequence":
        n, says = seq_messages(p["mermaid"]), p.get("says") or []
        if n != len(says):
            err(where, f"消息 {n} 条，says {len(says)} 句，要一条对一句")
        if n > 12:
            warn(where, f"消息 {n} 条，超过 12 条就拆")
    else:
        items = p.get("items") or []
        if not items:
            err(where, "items 为空")
        for k, it in enumerate(items):
            for f in NEEDS[t]:
                if not str(it.get(f) or "").strip():
                    err(where, f"items[{k}] 缺 {f}")
            if t == "risks" and it.get("tone") not in (None, "good", "warn"):
                err(where, f"items[{k}].tone 只能是 good / warn")
    if t in ("flow", "sequence", "state", "facts"):
        n = len(p.get("aside") or [])
        if not 2 <= n <= 4:
            warn(where, f"旁边的便签 {n} 张，建议 2–4 张")
    sayings = [s.get("say", "") for s in p.get("steps") or []] + list(p.get("says") or []) + [p.get("say") or ""]
    for s in sayings:
        if len(s) > 40:
            warn(where, f"说明超过 40 字：{s[:24]}…")


def main(path):
    html = open(path, encoding="utf-8").read()
    m = re.search(r'<script type="application/json" id="board-data">(.*?)</script>', html, re.S)
    if not m:
        err(path, "找不到 board-data")
        return
    try:
        data = json.loads(m.group(1))
    except ValueError as e:
        err(path, f"JSON 解析失败：{e}")
        return
    base = os.path.dirname(os.path.abspath(path))
    for f in ("board.js", "board.css"):
        if not os.path.isfile(os.path.join(base, "_engine", f)):
            err(path, f"旁边缺 _engine/{f}，把 skill 的 assets/_engine/ 复制过来")
    for f in ("project", "title", "summary"):
        if not str(data.get(f) or "").strip():
            err("顶层", f"缺 {f}")
    if not (data.get("basedOn") or {}).get("commit"):
        err("顶层", "缺 basedOn.commit")
    if not data.get("paths"):
        warn("顶层", "没有 paths，看白板时算不出落后多少提交")
    if len(data.get("stats") or []) > 5:
        warn("顶层", "stats 超过 5 个")
    parts = data.get("parts") or []
    if not 4 <= len(parts) <= 12:
        warn("顶层", f"{len(parts)} 部分，建议 4–12")
    for i, p in enumerate(parts):
        check_part(p, i)
    scan(data, "data")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("用法：python3 check.py <白板.html>")
    main(sys.argv[1])
    for line in errors + warns:
        print(line)
    print(f"{len(errors)} 错，{len(warns)} 提醒")
    sys.exit(1 if errors else 0)

---
name: eo-desk
description: |
  观测台：一页看全部项目「在哪个里程碑、下一件事、哪里等你、什么停住了、哪些会话没收尾」，点进项目看泳道（在做 / 下一步 / 之后 / 积压 / 已完成）。数据由本机脚本读项目文件、git 与 T3 会话库算出，常驻按间隔刷新，不调模型。也负责拆里程碑、排出口顺序，让「下一件事」算得出来。触发：观测台 / 打开观测台 / 哪里要我拍板 / 下一件事是什么 / 拆里程碑 / 排一下优先级 / /eo-desk。
  NOT FOR: 模块怎么工作（/eo-whiteboard）；推进某个 change（/eo-loop）；记决策与待办（/eo-record）。
---

# eo-desk — 观测台

两个动作：**开**（看）和**规划**（把路线图写到页面算得出下一件事）。脚本只读：不改项目文件、不发消息、不动 T3。

## 开（「打开观测台」「哪里要我拍板」「下一件事是什么」）

1. 生成：`python3 <本 skill 目录>/scripts/desk.py`。首次运行写 `~/.eo-skills/desk/config.json`：`roots` 扫哪些目录、`remotes`（`[{"name": "…", "ssh": "<ssh 别名>", "skip": ["~/projects/<只是同步副本的仓库>"]}]`，要能免密 ssh 且对方有 python3）、`refresh` 秒数、`out` 页面位置、`stale_days` 多久算停住
2. 常驻刷新：`pgrep -f "desk.py --watch"` 没有结果 → macOS 跑 `python3 <本 skill 目录>/scripts/desk.py --autostart on`（登录后自动刷新，挂了自动拉起；停用 `--autostart off`，pkill 会被立刻拉起）；其他系统 `nohup python3 <本 skill 目录>/scripts/desk.py --watch >/dev/null 2>&1 &`，停止用 `pkill -f "desk.py --watch"`
3. 给用户打开方式（macOS：`open ~/.eo-skills/desk/index.html`）。要在聊天里讲概况：读页面里 `id="data"` 那段 JSON，先答等你的事，再按项目说下一件事；不重算、不猜
4. 页面上哪条不对 → 改它的源头（change.md、报告、路线图、backlog），不改页面

## 规划（「拆里程碑」「排优先级」「下一件事不对」）

1. 读：change INDEX 与未归档 change 的标题和状态、backlog、现有路线图、AGENTS.md 当前阶段
2. 起草：按 [../eo-shared/milestones.md](../eo-shared/milestones.md) 写泳道表（按模块分 4–7 条）、已完成阶段（按 change 时间线归段，写 `change：a-b`）、当前阶段出口（在做的 change 在前，backlog 里属于本阶段的按依赖和风险排）、下一阶段的候选
3. 按 [../eo-shared/questioning.md](../eo-shared/questioning.md) 成批问一次：阶段怎么切、当前阶段的终点、前 5 件的顺序；其余给推荐
4. 写入：eo 项目写 `eo/docs/milestones.md`；旧布局（`eo-doc/`）写 `eo-doc/milestones.md`，其他目录不动。提交前缀 `doc:`，提交前问用户；重新生成一次页面，报下一件事是什么

## 页面数据从哪来

| 页面上 | 来源 |
|---|---|
| 当前里程碑、下一件事、之后、泳道 | 路线图文件 |
| change 的六段阶段条（方案 实施 测试 审查 验收 归档） | change.md 的 status、test.md / review.md 开头的结论、带 `[change-id]` 前缀的提交时间 |
| 停住 | 没归档，且最近一次带前缀的提交（没有就看目录提交）超过 `stale_days` |
| 积压 | backlog 里没进路线图的条目（`eo/backlog.md`，或旧布局的 `eo-doc/vault/backlog/` 卡片） |
| 等你 | 路线图备注 `等你·…`；测试或审查没过且 3 天没人修；待验收；T3 会话里没答的提问卡片；会话最后一条回复里的「要你做的」（格式见 [../eo-shared/reply-contract.md](../eo-shared/reply-contract.md) §1） |
| 没收尾的会话 | T3 会话库里没收尾、不是子 agent 的线程；标题链到 `t3extend://` / `t3code://`，点开回到 T3 |

## 事实说明

- 会话只读 T3 的库，命令行直接开的 Claude / Codex 会话不在列
- 会话既没有没答的卡片、最后一条回复也没写「要你做的」时，只列在「没收尾的会话」，不计入等你；写了「不需要你做什么」标为可以收尾
- 远端机器：脚本经 ssh 送过去跑 `--emit-json`；连不上就用上一次的数据，页面顶部提示
- 只依赖 Python 3.9+ 标准库；模板在 `assets/desk.html`，样式 token 取自 eo-dashboard 的设计系统

# 多条线：上层主控

用户要同时推进 ≥2 条互不依赖的工作时，喊 /eo-loop 的会话当**上层主控**：拆线、开线、盯线、排队合入、汇报。每条线在独立会话里跑普通 eo-loop（**线主控**），线里照常派子 agent。上层主控不派节点、不写代码、不改任何 change.md。

## ① 拆线

- 一条线 = 一个 change，或一串有前后依赖的 change（标了「依赖 #N」，或读 change.md 看得出要用前一个的产物），线内串行
- 线与线之间不能有依赖；按各 change 的拆批预估改动文件，代码文件有交集 → 并成一条线，或问用户。eo 共享文档（`eo/changes/INDEX.md`、`milestones.md`、`backlog.md`）的交集不算，合入时处理
- 每条线一个 worktree：基底能给隔离 checkout 的用基底的，否则按 `../../eo-shared/constraints/worktree.md` 建，分支 `eo/line-<主 change slug>`
- change 还没确认的，先在本会话按 eo-change 成批问完再开线
- 线都开在本机：别的机器上的线分支回不到本机快进
- 开跑前列出「线 → change → 基底 / 模型」，问一次「按此开？」。同时在跑的线超过 3 条，先报预算等点头

## ② 开线

开线前把各线要用的 change.md 提交到 main：隔离 checkout 只带已提交的内容。开线后核对每个 worktree 的 HEAD 就是 main 当前 head，不是就重建。

用 `substrates/` 里能开会话的基底（文件头 `开会话: 是`，按它的「开线」节）派出线主控。上层主控和线之间传话（「可合入」「轮到你」「main 已前进」）也走这个基底。启动语写目标不写步骤，必含：

- 你是线主控：在 `<worktree>` 的 `<分支>` 上用 /eo-loop 推进 `<change 路径列表>`，出口 archive，提交在线分支上
- 可以按 eo-loop 派子 agent
- 只写本 worktree：不碰 main，不碰其他线
- 要用户拍板时，把 change 状态写成 awaiting-human 或 blocked，并在本会话里用提问工具问；部署、推送、改线上数据只由用户在本会话里当面授权，上层主控转述的不算
- 到出口后按 `<eo-shared 绝对路径>/merge-queue.md` 报「可合入」，等通知再动

开线后把线登记进 `tmp/eo/lines.md`（格式见文末）。这份文件只由上层主控写。

## ③ 盯线

每个窗口（≤10 分钟）对每条线只读路由事实：该线 worktree 里 change.md 的 frontmatter、报告里的未决条目、分支最新提交、队列位置。不打开 diff，不进线会话替它干活。

- 线会话断了：按 lines.md 在同一 worktree 重开线主控，启动语加「接着推进」
- lines.md 丢了：从 `git worktree list` 找出含未归档 change 的 worktree 重建

## ④ 合入

按 `../../eo-shared/merge-queue.md`。上层主控是队列的唯一管理者，也是唯一在 main 上执行合并的会话。

## ⑤ 汇报

窗口报告先列所有线里要用户拍板的事（awaiting-human / blocked / 在等回答），写明去哪个会话答；再每条线一行：线 / 当前节点 / 状态 / 最近一次变化 / 队列位置。全部线合入后发收敛汇报（[reporting.md](reporting.md)）。

## lines.md 格式

```
# 线清单
> 上层主控唯一写入。可随时删，丢了从 git worktree list 重建；进度真相在各线的 change.md。

开线：<日期 时刻> · 上层主控：<会话> · 队列：<线 → 线>

| 线 | change | worktree · 分支 | 基底 · 模型 | 会话 | 队列 |
|---|---|---|---|---|---|

## 合入记录
- <时刻> <线> 合入 main（<旧 head> → <新 head>），<检查结果>
```

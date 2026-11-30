# 话题③ 两层主控与合入排队：原型

> 2026-11-30。已定：T30–T36（见议题 eo-skills-restructure），按「落地清单」搬进 skill。

## 现状（摸到的事实）

**会话**（近 60 天，本机 858 个 Claude / Codex 会话）
- 主流用法：一个你在聊的会话，加一批 T3 委派出去的 worker。同一项目同时开着两个以上你在聊的会话：t3-extend 10 天，兔村 3 天，其他项目零星
- T3 委派的 worker 很多直接跑在主目录：兔村 52 个、t3-extend 27 个、sub2api 16 个；跑在独立 worktree 的主要是 t3-extend（93 个）
- 一个会话指挥另一个也在跑 eo-loop 的顶层会话：**没有先例**。跨机器编排：没有

**多线并行**（14 份 eo-loop 收口流水 + 12 个项目近 90 天 git）
- 真实案例：万卷江湖一次 4 线、5 线（10 月起用的是 gfactory，不是 eo），兔村 3 线，cards 2 线，TangentCloud 2 组。全是一个主控同时带几条线、亲自合回 main
- 冲突几乎都落在登记类文件（INDEX、change.md 勾选行、注册表、名单）和生成物（.so、xlsx）上：文本取并集，生成物从源头重建，都是合并的人当场解决，返工小
- 真实成本在重跑：main 上本来就有的失败和抖动要对照判；依赖别的线的报告要合入后重跑；worktree 里跑不了的 e2e 要合回后补跑；共享工作区被 `git stash`、裸 `git commit` 污染后整轮重来
- 其他坑：隔离 worktree 落在旧提交上，首版按旧方案做完才发现（cards #45）；子 agent 不认总控转述的「用户已授权」

**现行规则的实际使用**
- 「冲突派回引入冲突的批」（granularity §6）：0 次。都是正在合并的一方当场解
- 「seq 撞号由更新 INDEX 自愈」：eo 项目 0 次触发；唯一 2 例在 gfactory，至今没人发现
- 「依赖 #N」：没人标；实践中有依赖的线用叠分支推进

**能开会话的方式**
- 本机：T3（`delegate_task` 能隔离 worktree、能派到已连的 2 台机器）；orca（装了，现在没在跑）；手动
- eve-agent：有 claude / codex / omp，没有 orca、tmux

## 形状

```
你 ──「/eo-loop 这三件事并行推进」
 │
 ▼
上层主控（main 工作区，就是你说话的会话）
 │  拆线 → 先把 change 问完并提交 → 开线 → 每 10 分钟读各线 change.md → 排队快进 main
 │  只写：tmp/eo/lines.md、main（只做 --ff-only）
 ├── 线 A 会话（worktree A）── 普通 eo-loop ── 子 agent：implement / test / review
 ├── 线 B 会话（worktree B）── 普通 eo-loop ── 子 agent …
 └── 线 C 会话（手动开）     ── 普通 eo-loop ── 子 agent …
       线只写自己的 worktree；到 archive 后报「可合入」，轮到时 merge main、解冲突、跑绿灯
```

| 角色 | 是谁 | 写什么 | 不做 |
|---|---|---|---|
| 上层主控 | 你喊 /eo-loop 的会话，输入是 ≥2 条互不依赖的工作 | lines.md；main 只快进 | 派节点、写代码、改 change.md、解冲突 |
| 线主控 | 每条线一个顶层会话，跑现在的 eo-loop | 本线 worktree 里的一切 | 碰 main、碰别的线 |
| worker | 线主控派的子 agent | 照现在的 eo-loop | — |

## 事实 → 规则

| 事实 | 草稿里的对应规则 |
|---|---|
| 冲突都是合并的一方当场解，没派回过 | 轮到时线主控在自己 worktree 里 `merge main` 解冲突；上层主控只快进 |
| 冲突集中在登记类文件和生成物 | 按三类处理：登记类两边都留、生成物重建、代码读懂再合 |
| 成本在重跑：基线失败、worktree 跑不了的检查 | 失败项回 main 对照，基线失败列出不拦；跑不了的报成「合后补跑」，上层主控在 main 补跑，期间队列暂停 |
| 共享工作区被别的会话污染 | 一条线一个 worktree，线之间不共享工作区 |
| 隔离 worktree 落在旧提交 | 开线前 change.md 先提交到 main；开线后核对 HEAD |
| 子 agent 不认转述的授权 | 部署、推送、改线上数据只认用户在该线会话里当面授权 |
| 报告里引用提交哈希 | 合 main 用 merge 不用 rebase |
| 依赖的线要等合入后重跑 | 有依赖的 change 放进同一条线，线之间不许有依赖 |

## 线清单样例（`tmp/eo/lines.md`，运行中）

```
# 线清单
> 上层主控唯一写入。可随时删，丢了从 git worktree list 重建；进度真相在各线的 change.md。

开线：12-02 10:12 · 上层主控：本会话（main）· 队列：B → A

| 线 | change | worktree · 分支 | 基底 · 模型 · 机器 | 会话 | 队列 |
|---|---|---|---|---|---|
| A | #26 → #27 | t3-1a2b · t3/price-card | T3 子线程 · Opus · 本机 | <link> | 2 |
| B | #28 | t3-3c4d · t3/exit-metrics | T3 子线程 · Sonnet · 本机 | <link> | 1 合入中 |
| C | #29 | ../proj-line-c · eo/line-ui-atoms | 手动 | 你开的 | — |

## 合入记录
- 12-02 15:40 B 合入 main（a1b2c3d → e4f5a6b），绿灯过，基线失败 2 项（同 main）；已告诉 A、C
```

观测台（话题④）的「按线列进度」就从这份清单加各线 change.md 现算。

## 草稿

- [draft-eo-loop-lines.md](draft-eo-loop-lines.md) → `eo-loop/references/lines.md`：拆线、开线、盯线、汇报
- [draft-merge-queue.md](draft-merge-queue.md) → `eo-shared/merge-queue.md`：入队、轮到时、合入、main 变红

## 落地清单（定了以后）

1. 两份草稿搬到位；eo-loop SKILL.md 加一句入口
2. 新增开会话的基底：`t3-thread.md`、`manual.md`；`orca-orchestration.md` 头部标 `开会话: 是`
3. granularity §6 的「冲突派回引入冲突的批」改成引用 merge-queue
4. 在一个真实项目上用 2 条线试跑一次，坑记进基底的已知陷阱

## 先不做

- 跨机器开线：线分支要回到本机才能快进，本地仓库多数没有共享 remote
- 线之间有依赖（叠分支）：先要求有依赖的放同一条线，等试跑后再看要不要支持

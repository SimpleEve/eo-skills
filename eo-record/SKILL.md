---
name: eo-record
description: |
  项目记录的统一写入口：决策（eo/decisions.md）、规则（eo/handbook/constraints/）、待办（eo/backlog.md）、议题（eo/topics/），并同步受影响的 AGENTS.md 与 eo/docs/。仅用户明确要求记录时触发：把这个决策记下来 / 记条规则 / 这个坑记一下 / 记到 backlog / 以后再做 / 这条 backlog 不做了 / 把讨论记下来 / /eo-record。
  NOT FOR: 对话里顺带出现的决定、坑、待办但用户没说要记（至多在话题收尾轻提一句「要不要记下来？」）。
---

# eo-record — 记下来

目录与上限见 [../eo-shared/layout.md](../eo-shared/layout.md)。仓库根没有 `eo/` → 提示先跑 `/eo-init`。

## 1. 判类型

| 用户在说 | 类型 | 写到 |
|---|---|---|
| 「当时为什么这么定」的取舍 | 决策 | `eo/decisions.md` |
| 「以后做 X 必须 / 禁止 Y」，或一个能写成这种话的坑 | 规则 | `eo/handbook/constraints/<领域>.md`；换到同类项目也成立的部分进通用库 `eo-shared/constraints/` |
| 「以后再做 / 记个待办」 | 待办 | `eo/backlog.md` |
| 「这条不做了 / 已经做了」 | 删待办 | `eo/backlog.md` 删行 |
| 「把这次讨论记下来」，讨论还没收口 | 议题 | `eo/topics/<slug>.md` |

一次对话两种都有 → 各记一条。教训写不成规则 → 告诉用户「这条不会改变以后的做法，建议不记」，用户坚持就写进对应议题或 change 的备注，不进 constraints。

## 2. 决策

1. **先过门槛**：同时满足三条才写——难撤回；以后的人没上下文会奇怪「为什么这么做」；确实是在几个方案之间取舍出来的。缺一条 → 告诉用户哪条不满足，建议留在议题或 change.md §1；用户坚持就写
2. 按 [references/decision-format.md](references/decision-format.md) 追加 `D<N>`（N = 现有最大号 +1），单条 ≤8 行；推翻旧决定时写「推翻 D<k>」，旧条目不改
3. **同步受影响的地方**：
   - 决定改变了系统设计 → 更新 `eo/docs/` 对应篇的正文
   - 决定形成代码层红线 → 同时按第 3 节写成规则
   - 决定改变了项目目标或硬边界 → 更新 AGENTS.md「北极星」或「红线」段（北极星只能经这里改，改前把新旧两版给用户确认）

## 3. 规则

1. **先判通用**：按 [../eo-shared/constraints.md](../eo-shared/constraints.md) §4 问「下一个同类项目照这条做，会不会错」——只去掉项目名还成立不算数。不会错 → 通用做法写进通用库（选已有篇，或按命名规则新建；新类别的前缀先问用户），本项目的配置名、数值、实例写项目篇并引用通用篇；会错或说不准 → 只写项目篇。拿不准就把拆分方案给用户确认
2. 项目篇：找触发面对应的那篇（按 `eo/handbook/INDEX.md`）；没有就新建，格式见 constraints.md §2
3. 写成一行：`- <要求或禁令>——<一句原因>（来源：D7 / 日期 + 事故一句 / 用户要求）`；与已有规则冲突 → 直接改那一条，写明新来源
4. 新建篇目时：`eo/handbook/INDEX.md` 加一行，AGENTS.md「动手前先读」表加一行
5. 能用脚本检查的 → 提议补进 `scripts/` 门禁并写进该篇「门禁」节

## 4. 待办

- 追加一行：`- YYYY-MM-DD <一句话>（来源：用户 / #14 review R-3 / 议题 <slug>）`
- 删除：用户说不做了或已完成 → 删那一行（历史交给 git）；eo-change 认领时由它删
- 文件不存在时建：首行 `# Backlog`

## 5. 议题

按 [../eo-shared/topic.md](../eo-shared/topic.md) 建或更新：已定 / 待定 / 查到的事实 / 产出。已有同主题议题 → 更新而不是新建。

## 6. 收尾

1. 核对：AGENTS.md ≤80 行、`eo/handbook/INDEX.md` ≤35 行、改过的约束篇 ≤120 行；`eo/` 下改过的文件相对链接无断链
2. 提交：`doc: <一句话>`（见 [../eo-shared/conventions.md](../eo-shared/conventions.md) §2），与当前进行中的 change 提交分开；写了通用库的，按 constraints.md §4 在 eo-skills 仓库另提交一次
3. 输出：写到哪个文件、哪一条、一句摘要；同步改了哪些地方

## 约束

- 只在用户明确要求时写，不做关键词嗅探
- decisions.md 只追加，不改旧条目；规则可以直接改（它描述的是现在必须怎样）
- 超预算先压缩：AGENTS.md 超 80 行时把细则下放到约束篇，不加行

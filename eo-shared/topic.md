# 议题文档（单一来源）

> 写入：eo-change（讨论装不进一个 change 时）、eo-record（用户要求「把讨论记下来」）。读取：任何续接这场讨论的会话。位置：`eo/topics/<slug>.md`。

## 1. 什么时候建

- 讨论能装进一个 change → 不建，结论直接写进 change.md §1「已定」
- 满足任一才建：讨论跨会话、要拆成多个 change、还没决定做不做

## 2. 格式

```markdown
---
topic: <slug>
status: open          # open | settled | dropped
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

# <标题>

## 要解决什么
<1–3 句>

## 已定
| # | 决定 | 理由 | 日期 |
|---|---|---|---|
| T1 | <一句话> | <一句话> | MM-DD |

## 待定
- <问题>：依赖 T?；推荐 <答案>

## 查到的事实
- <事实>（来源：路径 / 链接 / 命令）

## 产出
- 变更：#NN <slug> …
- 决策：D? …
```

## 3. 维护

- 每轮问答后更新「已定」与「待定」，`updated` 改当天；超过 150 行就把已落地的「已定」条目压成一行指向产出
- **进 decisions.md 的门槛**：「已定」里的一条，同时满足三条才由 eo-record 写成 D 条——难撤回；以后的人没上下文会奇怪「为什么这么做」；确实是在几个方案之间取舍出来的。缺一条就只留在议题里
- 讨论收口：要做的拆成 change（序列按 [granularity.md](granularity.md) §6 标依赖），`status: settled`；决定不做 → `dropped` 并写一句为什么
- settled / dropped 后不再改，作为历史保留
- 与 handoff 的分工：handoff 是执行进度的临时快照（tmp/eo/），用完即弃；议题是讨论结论，长期保留。两者并存时 handoff 只需指向议题

# change.md 模板

写入 `eo/changes/<NN>-<slug>/change.md`，**≤60 行**。§1–§4 必填，§5 有内容才写。第一受众是用户：§1–§3 用人话，§4 才是给实施者的。

```markdown
---
id: batch-export        # slug 即身份，首个 commit 后不可改名
seq: 14                 # 显示序号，补零作目录前缀
title: 批量导出
summary: <一句话意图，≤50 字>
brief: ~                # 做了什么 / 在哪看到 / 怎么验收，≤3 句；写不出留空
status: draft           # draft | confirmed | implementing | verifying | awaiting-human | archived | blocked
type: feature           # bootstrap | feature | enhance | refactor
gates: []               # 挂了哪些闸门：plan-review / test / code-review
base_commit: ~          # eo-implement 首次执行时写入
commits: []             # eo-archive 归档时写入（只做审计）
created: 2026-11-30
---

# #14 批量导出

## §1 解决什么问题
<为谁解决什么问题、为什么现在做，1–3 句，含用户原话要点>

已定：
- <决定> → <结论>（理由；来源：议题 T3 / D7 / backlog 条目）

## §2 完成后我应该看到什么
- [ ] AC-1 [自动] 打开导出对话框选中多条，点导出后得到 `<项目名>-<日期>.zip`，行数等于选中数
- [ ] AC-2 [自动] 选中数为 0 时点导出，看到「请先选择条目」，不产生文件
- [ ] AC-3 [人工·非阻塞] 导出完成提示不遮挡列表（人工:导出一次过目提示位置）

## §3 验收与边界
- 怎么验：自动项由 <implement 自验 / test 闸门> 执行，证据见 implement.md / test.md；人工项照 acceptance.md 勾选
- 不通过：阻塞项不过禁止归档，回 implement 修；非阻塞项记入 eo/backlog.md
- 必读约束：eo/handbook/constraints/<篇>.md
- 写入范围：<目录或文件模式>

## §4 拆批
### Batch 1（MVP）
- [ ] TODO-1 <描述>（文件：src/export/dialog.tsx；AC-1）
### Batch 2a
- [ ] TODO-2 <描述>（文件：…；AC-2）
### Batch 2b
- [ ] TODO-3 <描述>（文件：…；AC-3）

## §5 风险与开放问题
- 风险信号：命中「外部契约」→ 挂方案审查；未命中其余（理由一句）
- 豁免：<什么信号、豁免了哪个闸门、日期>
- OQ-1 <开放问题>（推迟原因），全篇最多 3 条
```

| type | 语义 |
|---|---|
| `bootstrap` | 从零起步（新项目 / 新能力首开） |
| `feature` | 新增用户可见能力 |
| `enhance` | 调整已有能力 |
| `refactor` | 内部重构，用户可见行为不变（AC 写「行为不变」的回归口径） |

没有 `fix` 类型：bug 走 /eo-fix。

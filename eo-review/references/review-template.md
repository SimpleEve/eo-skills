# review.md 模板（代码审查）

写入 `eo/changes/<NN>-<slug>/review.md`，**覆盖重写，≤80 行**。第 2 轮起默认增量核销：先核销上一版 open P0（fixed 按修复 commit 复验 → verified / 回 open），新发现仅限本轮修复引入的回归；P1 默认非阻塞（去向记入 `eo/backlog.md`）。

```markdown
# 代码审查 — #14 批量导出
> 结论：通过 / 不通过（P0 x）/ 有保留通过（P1 x）｜ 基线 <short-sha> ｜ 第 N 轮 ｜ 更新 YYYY-MM-DD

| ID | 级别 | 摘要 | 位置 | 根因 | 状态 |
|---|---|---|---|---|---|
| R-1 | P0 | <一句话> | `src/export/zip.ts:42` | implementation | open / fixed / verified / waived |

## AC 覆盖
| AC | 结果 | 依据 |
|---|---|---|
| AC-1 | ✅ / ❌ / ⚠️ | <测试或代码位置> |

## 硬约束核对
- <篇目 / 红线>：✅ 或 R-x

## 试过的攻击面
- <构造过的对抗输入、核验过的前提、推演过的失败路径>

## 非阻塞观察
- <P1 / P2 一句话>（去向：本 change 内 / 后续 change / 记入 eo/backlog.md）
```

- 根因：`implementation`（业务代码）/ `test-asset`（测试本身）/ `requirement`（验收口径或方案有误，建议回 /eo-change）
- `waived` = 用户当场裁决不修，附原话要点，不阻塞归档

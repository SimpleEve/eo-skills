# 横切约定（单一来源）

> change 身份、commit 前缀、状态机。目录与路径见 [layout.md](layout.md)，change 目录内的文件见 [change-protocol.md](change-protocol.md)。

## 1. change 身份：slug 即 id，seq 是显示序号

**身份 = kebab-case 语义 slug**（如 `batch-export`），只钉在改不动的位置：commit 前缀 `[<slug>]`（首个 commit 后不可改名，改名即断链）。

- **出生查重**：扫 `eo/changes/` 与 INDEX.md；有 remote 时 `git ls-tree origin/<默认分支> -- eo/changes/` 兜底（防多 worktree 撞名）。撞名 → 换更具体的 slug
- 拒绝 `fix-` 前缀（bug 走 /eo-fix）

**目录名 = `<NN>-<slug>/`**，`NN` = frontmatter `seq` 补零（两位起，跨百整体加宽），供 `ls` 按序排出。目录名可以 `git mv`，seq 放这里是安全的。下文 `<change-id>` 一律指该目录。

**seq 允许撞号**（多 worktree 并行分配是常态）：任何更新 INDEX 的动作顺手查重；重号 → `created` 晚者让号（同日 → slug 字典序大者让号）：改 frontmatter `seq` → `git mv` 目录 → 改 INDEX 行 → 一句话报告。commit 前缀绝不动。用户说「14 那个」→ 查 INDEX 解析成 slug。

## 2. commit 前缀

| 场景 | 前缀 | 示例 |
|---|---|---|
| change 相关提交（实施批次、测试资产、归档收尾） | `[<slug>]` | `[batch-export] 导出模块 Batch 1` |
| 直改：bug 小修 | `fix:` | `fix: 修正导出文件名日期格式` |
| 直改：UI / 样式 / 文案 | `ui:` | `ui: 调整卡片间距` |
| eo/ 下的文档维护（决策、约束、backlog、议题） | `doc:` | `doc: 记录 D12 合入队列只放一个` |

`[<slug>]` 是 eo-archive 归集提交区间的依据。推荐一次 change 一次 commit；分批时一批一 commit，归档至多补一个收尾 commit。trivial 直改即使落在某活跃 change 范围内也走 `fix:` / `ui:`，不触发该 change 的复审。

## 3. 状态机

```
draft → confirmed → implementing → verifying → awaiting-human → archived
                         ↑______________|            ↑
                       闸门有未决阻塞项        只剩人工验收时进入；没有人工项直接归档
任何活跃状态 → blocked（卡住，写 blocked_on）→ 解除后回原状态
```

| 流转 | 由谁写 |
|---|---|
| draft → confirmed | eo-change，用户在对话里确认后 |
| confirmed → implementing | eo-implement 首次执行 |
| implementing → verifying | 派发闸门时：loop 期间总控写，单独调用时闸门自己写 |
| verifying → implementing | 闸门报告有未决阻塞项：loop 期间总控写，单独调用时闸门自己写 |
| → awaiting-human | 自动项全部通过、只差人工验收：eo-implement（无闸门时）或总控 / 闸门（有闸门时） |
| implementing / verifying / awaiting-human → archived | eo-archive 四问门通过，不可逆 |
| implementing → draft | eo-change 回炉 |
| → blocked | 任何 skill 遇到要用户或外部才能解的卡点；frontmatter 写 `blocked_on: <等谁、等什么>`，解除时删字段回原状态 |

- **用户永不手改 frontmatter**：确认动作发生在对话里，skill 负责落盘
- **awaiting-human 与 blocked 就是「等你」**：观测与汇报优先列出这两类
- **熔断不用计数字段**：修复轮次凭报告与对话判断，历史交给 git
- **旧值兼容**：读到 `reviewed` / `done` 视同 `verifying`，顺手改写；读到 `backlog` 状态的 change 按 draft 处理

**文本同步不是回炉**：意图不变的文本维护（措辞对齐实现、就地补 AC、typo）直接改，不回 draft；边界以 eo-change「回炉」节为准。

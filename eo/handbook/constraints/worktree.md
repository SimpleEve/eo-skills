# Worktree：多现场并行

**何时读**：开 worktree 改本仓前；合并回 main 前。

## 规则
- 本仓 main 工作区被 `~/.agents/skills/` 软链实时使用：大改动一律在单独 worktree 里做，改完一次性合回 main，避免其他会话读到半成品
- change 提交前缀 `[<slug>]` 是跨 worktree 归集的唯一索引；slug 出生时查重（含 `git ls-tree origin/main -- eo/changes/`）
- codegraph 索引按目录隔离，每个 worktree 各自 `codegraph init`；`.codegraph/` 不入库

## 门禁
- 合回 main 后核对 `~/.agents/skills/eo-*` 软链全部能解析到 SKILL.md

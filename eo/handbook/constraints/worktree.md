# Worktree：本仓参数

**何时读**：开 worktree 改本仓前；合并回 main 前。通用规则见 通用：worktree；本篇只写本仓特有的规则。

## 本仓特有的规则
- 本仓 main 工作区被 `~/.agents/skills/` 软链实时使用：大改动一律在单独 worktree 里做，改完一次性合回 main，避免其他会话读到半成品

## 门禁
- 合回 main 后核对 `~/.agents/skills/eo-*` 软链全部能解析到 SKILL.md

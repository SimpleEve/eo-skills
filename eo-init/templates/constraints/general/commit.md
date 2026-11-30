# Commit：前缀与粒度

**何时读**：每次提交前。

## 规则
- change 相关提交用 `[<slug>]`：`[<slug>] <一句话说清改了什么>`——eo-archive 靠它归集提交区间
- 直改 bug 小修用 `fix:`，直改 UI / 样式 / 文案用 `ui:`，`eo/` 下的文档维护用 `doc:`
- 正文中文短句，一句话说清改了什么；seq 不进 commit message；slug 首个 commit 后不改名
- trivial 直改即使落在某活跃 change 范围内也走 `fix:` / `ui:`
- 推荐一次 change 一次 commit；分批时一批一 commit
- 待补：从本仓 `git log` 归纳出的其他前缀

## 门禁
- review 核对本 change 提交是否都带 `[<slug>]`

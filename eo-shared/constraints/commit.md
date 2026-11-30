# Commit：前缀与粒度

**适用**：全部 eo 项目。**何时读**：每次提交前。

## 规则
- change 相关提交用 `[<slug>]`：`[<slug>] <一句话说清改了什么>`——eo-archive 靠它归集提交区间
- 直改 bug 小修用 `fix:`，直改 UI / 样式 / 文案用 `ui:`，`eo/` 下的文档维护用 `doc:`
- 正文一句话说清改了什么，语言跟随项目既有习惯；seq 不进 commit message；slug 首个 commit 后不改名
- trivial 直改即使落在某活跃 change 范围内也走 `fix:` / `ui:`
- 推荐一次 change 一次 commit；分批时一批一 commit
- fork 项目：eo 前缀与上游的提交风格并存，同步上游时不改写上游历史

## 项目篇要补的参数
- 从 `git log` 归纳出的其他前缀（如上游的 Conventional Commits）、不要手工模仿的自动化提交格式

## 门禁
- review 核对本 change 的提交都带 `[<slug>]`

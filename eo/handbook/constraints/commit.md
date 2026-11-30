# Commit：前缀与粒度

**何时读**：每次提交前。

## 规则
- change 相关提交用 `[<slug>]`：`[<slug>] <一句话说清改了什么>`
- 直改 bug 用 `fix:`，直改文案或样式用 `ui:`，`eo/` 下文档维护与 skill 文本改动用 `doc:`
- 正文中文短句，一句话说清改了什么；seq 不进 commit message
- 推荐一次 change 一次 commit；分批时一批一 commit

## 门禁
- review 核对本 change 提交是否都带 `[<slug>]`

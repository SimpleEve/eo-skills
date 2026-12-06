# 通用约束库

> 换到同类的另一个项目照做也不会错的规则。项目不复制正文：在自己的 `eo/handbook/INDEX.md`「通用约束」节登记用到哪几篇，AGENTS.md「动手前先读」表里写「通用：<篇名>」；本项目的路径、配置名、数值写在项目篇里。准入与命名见 [../constraints.md](../constraints.md) §4。

| 篇目 | 管什么 | 适用 | 何时读 |
|---|---|---|---|
| [comments.md](comments.md) | 注释只写代码表达不了的约束 | 全部项目 | 编辑任何代码前 |
| [commit.md](commit.md) | 提交前缀与粒度 | 全部 eo 项目 | 每次提交前 |
| [worktree.md](worktree.md) | 多 worktree 并行、归集与合流 | 用 worktree 并行开发的项目 | 开 worktree 前、合并并行分支前 |
| [prod-debugging.md](prod-debugging.md) | 线上报错先对齐四样证据再改代码 | 有线上服务的项目 | 排查线上报错、超时、数字对不上时 |
| [web-ui.md](web-ui.md) | Token 与组件四层、第二次就抽、验收截图取真实路由 | web 前端项目 | 写页面、加组件、改样式、截图验收前 |
| [gateway-quota.md](gateway-quota.md) | 号池配额错误标记、冷却、停调 | API 网关 / 号池调度项目 | 改调度、冷却、额度探测前；接新号池后 |
| [gateway-billing.md](gateway-billing.md) | 计费异常逐请求取证、自动处置 | API 网关 / 号池调度项目 | 改计费审计、风控、处置前 |

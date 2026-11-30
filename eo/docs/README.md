# eo-skills：系统总览

> 只写现在是什么样。过程在 eo/changes/ 与 eo/topics/，理由在 eo/decisions.md。

## 怎么工作

eo-skills 是一套装进 agent（Claude Code / Codex / Antigravity）的 skill，没有可执行程序。两层：

- **skill**（`eo-*/SKILL.md` + 各自的 `references/`）：agent 运行时按触发词加载的操作指令
- **共享规范**（`eo-shared/`）：多个 skill 共用的口径，只写一处；skill 以 `../eo-shared/<file>` 相对路径引用，所以必须整套安装

接入 eo 的项目只多一个 `eo/` 目录和一份按规范写的 AGENTS.md（目录规范见 `eo-shared/layout.md`）。跨项目复用的规则在通用约束库 `eo-shared/constraints/`，项目只引用、写自己的参数。

```mermaid
flowchart LR
  init["/eo-init"] --> change["/eo-change<br/>查事实、问完决定、写 change.md"]
  change --> impl["/eo-implement"]
  impl --> arch["/eo-archive<br/>四问门 + 回写活文档"]
  change -.风险信号.-> plan["/eo-review 方案审查"]
  impl -.风险信号.-> gates["/eo-test ∥ /eo-review 代码审查"]
  gates -.未决项.-> fix["/eo-fix 循环内修复"] -.-> gates
  loop["/eo-loop 总控"] -.派发.-> change & impl & gates & arch
  record["/eo-record"] --> eo[("eo/ 决策·规则·待办·议题")]
```

## skill 一览

| skill | 做什么 |
|---|---|
| eo-init | 新建 `eo/` 骨架与 AGENTS.md；旧布局迁移；重跑刷新 |
| eo-change | 查事实、成批问决定、写 change.md；讨论装不下时落议题 |
| eo-implement | 按批实现、批末自验、写 implement.md |
| eo-fix | 口喷 bug 与循环内反馈修复 |
| eo-test | 独立测试闸门 |
| eo-review | 方案审查与代码审查两种闸门 |
| eo-loop | 总控：圈线段、派发到执行基底、窗口化汇报；多件互不依赖的工作同时推进时当上层主控，每条线开一个会话、排队合回 main |
| eo-archive | 四问验收门、冻结 change、回写活文档 |
| eo-record | 记决策、规则、待办、议题 |
| eo-handoff | clear 前的会话交接快照 |
| eo-whiteboard | 模块白板：画（HTML，按图播放）、看（现算现在到哪）、考（闭卷答辩） |
| eo-desk | 观测台：全部项目总览 + 单项目泳道，本机脚本每 30 秒从文件、git 与 T3 会话库重算；拆里程碑让「下一件事」算得出来 |

## 现在到哪

目录精简已落地（D7–D10），老项目在各自下次跑 eo-init 时迁移；通用约束库已建（D11）；白板 eo-whiteboard 已落地，sub2api 的 ClinePass 号池是第一页。两层主控的规则已落地（D12），等一个真实项目用两条线试跑。观测台 eo-desk 已落地（D13），兔村是第一个有路线图的项目，其余项目要先拆里程碑。

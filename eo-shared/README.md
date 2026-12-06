# eo-shared — 共享规范（非 skill）

本目录**不是可触发的 skill**，是 eo-* 各 skill 引用的单一来源规范。带 SKILL.md 只为让 skills CLI（`npx skills add`）把它随整套一起分发；各 skill 以 `../eo-shared/<file>` 相对路径引用，**必须整套安装**，单独拷贝某个 skill 会断链。

| 文件 | 内容 |
|---|---|
| [layout.md](layout.md) | 项目目录：`eo/` 目录树、谁写、多长、冲突裁决、原型与 tmp/eo |
| [conventions.md](conventions.md) | change 身份（slug / seq）、commit 前缀、状态机 |
| [change-protocol.md](change-protocol.md) | change 目录里的文件、唯一写入方、谁读什么、brief、报告公共格式 |
| [questioning.md](questioning.md) | 提问纪律：事实自己查、成批问前沿、必问的两类 |
| [granularity.md](granularity.md) | 粒度硬指标、trivial 判据、拆分、风险信号与闸门、并行 |
| [change-hygiene.md](change-hygiene.md) | 变更卫生三条不变量（共享事实源前置 / 同构面闭环 / 组合边界复核）与双生效通道 |
| [milestones.md](milestones.md) | 路线图文件格式：泳道表、阶段、按先后排的出口项（eo-desk 解析） |
| [ac-spec.md](ac-spec.md) | 验收清单（AC）怎么写、怎么勾、起环境的纪律 |
| [acceptance.md](acceptance.md) | 人工验收单：模板、勾选规则、失效重置、引导走查 |
| [constraints.md](constraints.md) | 硬约束篇目怎么写、教训怎么变成约束、怎么消费、什么进通用库 |
| [constraints/](constraints/INDEX.md) | 通用约束库：换到同类项目也成立的规则（不是规范，是被项目引用的约束篇；每篇按约束格式 ≤120 行） |
| [topic.md](topic.md) | 议题文档：何时建、格式、进 decisions.md 的门槛 |
| [research.md](research.md) | 调研沉淀的格式、INDEX 与消费规则 |
| [reply-contract.md](reply-contract.md) | 停下等你时的「要你做的」；长任务收尾汇报四条 |
| [goal-contract.md](goal-contract.md) | 目标契约七维、证明分层、Unknown 权限（eo-loop 执行守卫用） |
| [jev-gate.md](jev-gate.md) | jev 独立复判：风险信号复判、卡点根因预判 |

**维护规则**：口径只改这里，不在任何 skill 内复制正文。规范每篇不超过 80 行，超了先压缩。

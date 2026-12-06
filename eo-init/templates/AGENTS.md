# {{项目名}} — {{一句话：这是什么}}

{{两三句定位：给谁用、解决什么、边界在哪}}
当前阶段：{{阶段名，一句话}}（详见 eo/docs/milestones.md）

## 北极星
> {{一句话：成功了从外面看是什么样}}
1. {{支柱一：做到什么}}
2. {{支柱二：做到什么}}
3. {{支柱三：做到什么}}

## 目录
| 路径 | 是什么 | 什么时候读 |
|---|---|---|
| {{src/xxx/}} | {{一句话}} | {{什么时候}} |
| DESIGN.md | Design Token 唯一来源 | 任何 UI 改动前 |
| eo/ | 设计、决策、调研、手册、变更 | 按下表一跳直达 |

## 动手前先读
| 要做的事 | 先读 |
|---|---|
| 了解系统怎么工作、当前状态 | eo/docs/README.md |
| 写页面、加组件、改样式 | eo/handbook/constraints/ui.md；通用：web-ui |
| {{改某类代码}} | eo/handbook/constraints/{{篇}}.md；通用：{{篇名，没有就删}} |
| 编辑任何代码 / 提交 | 通用：comments、commit |
| 查某个设计为什么这么定 | eo/decisions.md |
| 本地起环境、部署 | eo/handbook/deploy/ |

## 红线（违反即停）
- {{禁令}}——{{一句原因}}

冲突时以此为准：eo/decisions.md 最新条 > eo/docs > eo/handbook > eo/research

<!-- eo:start -->
## 工作流
- 新需求或改功能用 /eo-change，串起来跑用 /eo-loop，修 bug 用 /eo-fix
- 你说「记下来」时用 /eo-record：决策写 eo/decisions.md，规则写 eo/handbook/constraints/（换到同类项目也成立的进通用库），待办写 eo/backlog.md
- 表里写「通用：x」的，读 ~/.agents/skills/eo-shared/constraints/x.md；本项目用到哪些见 eo/handbook/INDEX.md
- 多处或多步改动守三条变更卫生（详见 ~/.agents/skills/eo-shared/change-hygiene.md）：共享事实源前置抽唯一定义 / 同构对称路径同步闭环 / 跨批合流复核「上游新输出→下游状态输入」
- 长任务收尾按四条汇报：做了什么 / 为什么 / 产出在哪 / 遇到的问题
<!-- eo:end -->

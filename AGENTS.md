# eo-skills — 给 AI agent 用的开发工作流 skill 套件

一套装进 Claude Code / Codex / Antigravity 的 skill：开工前把事实查清、把决定问完，实施、测试、审查各写一份文件，归档时回写活文档。没有可执行程序，交付物就是 `eo-*/` 下的 markdown。
当前阶段：v4 目录精简与观测重做（详见 eo/docs/milestones.md）

## 北极星
> 切回任何一个项目，一页就能想起它怎么工作、卡在哪、要我拍什么板。
1. 开工前问完：事实 agent 自己查，决定成批交给用户，不默默假设
2. 文件少而短：一个项目一个 `eo/`，一个文件一个写入方，每份都有行数上限
3. 任何 agent 都能装：只依赖 Agent Skills 约定，不依赖某个 CLI 或服务

## 目录
| 路径 | 是什么 | 什么时候读 |
|---|---|---|
| eo-*/ | 12 个 skill：SKILL.md + 用到时才读的 references/（eo-whiteboard、eo-desk 另有 assets/ 模板与 scripts/ 脚本） | 改对应 skill 时 |
| eo-shared/ | 多个 skill 共用的规范，只写一处 | 改口径时；skill 里引用它 |
| install.sh / install.bat | 软链安装到 ~/.agents/skills 与各 agent 目录 | 改安装方式时 |
| eo/ | 本仓自己的设计、决策、调研、手册、变更 | 按下表一跳直达 |

## 动手前先读
| 要做的事 | 先读 |
|---|---|
| 了解整套 skill 怎么配合 | eo/docs/README.md |
| 新增或修改任何 skill、eo-shared、通用约束库 | eo/handbook/constraints/skill-writing.md |
| 改目录规范或 change 协议 | eo-shared/layout.md、eo-shared/change-protocol.md |
| 开 worktree 做大改动、合回 main | eo/handbook/constraints/worktree.md；通用：worktree |
| 编辑代码 / 提交 | 通用：comments、commit |
| 查某个设计为什么这么定 | eo/decisions.md |

## 红线（违反即停）
- SKILL.md 只写操作指令与运行时文件引用——设计理由、决策编号、调研出处留在 eo/
- 口径只在 eo-shared/ 写一处，skill 里引用，不复制正文
- 大改动不在 main 工作区原地做——main 被各项目的软链实时使用
- 不写检查 SKILL.md 措辞的测试——它把措辞锁死，妨碍精简

冲突时以此为准：eo/decisions.md 最新条 > eo/docs > eo/handbook > eo/research

<!-- eo:start -->
## 工作流
- 新需求或改功能用 /eo-change，串起来跑用 /eo-loop，修 bug 用 /eo-fix
- 你说「记下来」时用 /eo-record：决策写 eo/decisions.md，规则写 eo/handbook/constraints/（换到同类项目也成立的进通用库），待办写 eo/backlog.md
- 表里写「通用：x」的，读 ~/.agents/skills/eo-shared/constraints/x.md；本项目用到哪些见 eo/handbook/INDEX.md
- 多处或多步改动守三条变更卫生（详见 ~/.agents/skills/eo-shared/change-hygiene.md）：共享事实源前置抽唯一定义 / 同构对称路径同步闭环 / 跨批合流复核「上游新输出→下游状态输入」
- 长任务收尾按四条汇报：做了什么 / 为什么 / 产出在哪 / 遇到的问题
<!-- eo:end -->

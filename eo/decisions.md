# 决策日志

> 只追加。冲突时最新一条为准。收录门槛：难撤回 + 没上下文会让人意外 + 确实有取舍。

## D1 修复循环收敛靠事后熔断（2026-07-19）
- 定了什么：修复轮次到 3 轮或各轮失败位置互不相同 → 停下交用户裁决，可选卡点检查（新鲜上下文判根因）；回炉走轻量协议，不冻结文件
- 为什么：AI 审查循环到零 finding 没有先例，LLM 审查方不幂等，自我修正收益集中在前 1–2 轮
- 后续：v3 去掉了 fix_rounds / plan_revision 计数字段，轮次凭报告与对话判断

## D2 eo-dashboard 废弃，eo-board 为唯一呈现层（2026-07-24）
- 定了什么：cli/eo-board 单 / 多项目一体，新建 `~/.eo/projects.json` 注册表
- 后续：被 D8 推翻

## D3 Obsidian 降级为可选镜像，项目记录默认进仓库（2026-07-24）
- 定了什么：新项目默认 local 模式、管理侧随仓库提交；存量 vault 项目保持不迁
- 后续：「存量不迁」被 D7 推翻

## D4 投影层插件化为 eo-sync（2026-07-24）
- 定了什么：CLI 为核、skill 薄壳；适配器走 PATH 发现，单向同步，归档自动触发
- 后续：被 D8 推翻

## D5 eo-sync 增加 watch 自动档（2026-07-25）
- 后续：被 D8 推翻

## D6 eo-board --all 聚合页改为 change 流首页并支持路由下钻（2026-07-27）
- 后续：被 D8 推翻

## D7 推翻 D3：eo 的东西全部收进项目内 `eo/` 一个目录，不再用 vault（2026-11-30）
- 定了什么：项目记录与代码侧文档合并进 `eo/`，按回答的问题分域（docs / decisions.md / research / handbook / changes / topics / prototype）；删 `.eo-project.json`；老项目在下次跑 eo-init 时迁移
- 为什么：18 个项目放法各异、配置四代并存；fork 项目根目录的 docs/ 属于上游，摊在根目录会冲突；单目录也方便公开仓库整体软链到私有库
- 来源：议题 eo-skills-restructure T1–T3、T6

## D8 推翻 D2、D4–D6：删除 eo-board / eo-sync / eo-helper 与 GitHub 同步（2026-11-30）
- 定了什么：删 cli/ 与全部测试；观测改由后续的白板与观测台承担
- 为什么：看板按状态分列抓不住重点，真正要的是一眼看到「哪里要我拍板」；同步层是伪需求
- 来源：议题 eo-skills-restructure T4、T5

## D9 skill 精简到 10 个，保留 fix 与 archive（2026-11-30）
- 定了什么：保留 init、change、implement、fix、test、review（含方案审查）、loop、archive、record、handoff；删 brainstorming、design、doc-manager、recall、backlog、change-review（并入 review）
- 为什么：按近 75 天调用量取舍；v4 删掉的 fix（139 次）与 archive（29 次）用量高，保留
- 来源：议题 eo-skills-restructure T15

## D10 开 change 前成批问完决定，替代「每轮 1–2 问」（2026-11-30）
- 定了什么：事实自己查；一轮问完前置已定的那层问题，≤6 题，每题带推荐答案；问完复述、确认后才写 change.md
- 为什么：逐题挤牙膏拖长会话，用户成批作答更快；做法借自 grilling
- 来源：议题 eo-skills-restructure T11

## D11 通用约束集中在 eo-skills 的 eo-shared/constraints/，项目只引用（2026-11-30）
- 定了什么：跨项目复用的规则放 eo-skills 仓库 `eo-shared/constraints/`，skill 与 AGENTS.md 运行时读，eo-init 不再把模板复制进项目；项目篇只写本项目的参数、实例与特有规则。准入标准是「换到同类的另一个项目照做也不会错」，只去掉项目名不算；不分类别的按工具或主题命名（docker、comments），只在某类项目成立的加类别前缀（game-、web-、gateway-）
- 为什么：复制进项目的模板改了之后旧项目拿不到，各份慢慢不一样；放个人目录两台机器难同步，放全局 CLAUDE.md 只有 Claude 能读且每轮占上下文。准入从宽会把只在原项目成立的做法推给别的项目
- 来源：议题 eo-skills-restructure T22–T25

## D12 两层主控做成 eo-loop 的上一层，合入排队写进 eo-shared（2026-11-30，已被 D14 撤销）
- 定了什么：多件互不依赖的工作同时推进时，喊 /eo-loop 的会话当上层主控，拆成「线」，每条线开一个顶层会话跑普通 eo-loop；开线前 change 先问完并提交，同时 ≤3 条线；合入时线主控在自己 worktree 里 `git merge main` 并当场解冲突，上层主控只做 `--ff-only`；main 上也失败的测试列出不拦。规则在 `eo-loop/references/lines.md` 与 `eo-shared/merge-queue.md`，开会话的方式是可插拔基底（t3-delegate、orca-orchestration、manual）
- 为什么：子 agent 不能再派子 agent，一条线要从 change 跑到 archive，只能是独立会话；单开 skill 会和 eo-loop 抢触发说法。历史上冲突全由合并的一方当场解，「派回引入方」0 次；合入的主要成本是重跑，不是冲突
- 来源：议题 eo-skills-restructure T30–T36；原型 `eo/prototype/2026-11-30-two-layer/`

## D13 观测台 eo-desk：脚本从文件算，路线图决定下一件事（2026-12-01）
- 定了什么：新增 eo-desk。总览（一行一个项目）+ 项目页（一行一条泳道，列是在做 / 下一步 / 之后 / 积压 / 已完成），同一页面切换，样式用 eo-dashboard 的 token。本机脚本每 30 秒从 change 文件、报告、git、backlog、路线图和 T3 会话库重算，远端经 ssh 跑同一脚本；「下一件事」= 当前阶段第一个没勾的出口项，路线图格式写在 eo-shared/milestones.md
- 为什么：常驻 agent 刷新费 token 且不稳；结构化信号为零时只能靠写下来的计划；按状态分列的看板抓不住重点（D8），用户要的是在哪、下一件、等谁
- 来源：议题 eo-skills-restructure T37–T41

## D14 撤掉两层主控，eo-loop 只有一层（2026-12-02）
- 定了什么：删除 D12 的上层主控、线、开线基底与合入排队（`eo-loop/references/lines.md`、`eo-shared/merge-queue.md`、`manual` 基底、各基底的「开线」节）；eo-loop 只保留一个总控会话直接派 worker。同时推进几件互不相干的事，由用户自己开几个会话各跑 eo-loop。D12 里与层数无关的一条保留：并行批合流时冲突由合并的一方当场解，分类处理写进 granularity §6
- 为什么：用户本来没想要多层调度，落地后成了 agent 套 agent；多一层就多一份会话成本和传话环节
- 来源：议题 eo-skills-restructure T46

## D15 变更卫生契约落 eo-shared 单一来源，走被动 eo 块与四处流程检查点双通道（2026-12-06）
- 定了什么：新增 `eo-shared/change-hygiene.md` 收敛三条全局不变量（共享事实源前置 / 同构面闭环 / 组合边界复核）；AGENTS.md 的 `eo` 块放一行压缩版兜底直改，流程侧分别落进 `granularity §6` 第三条互不干扰判据、`eo-implement` / `eo-fix` 自检、`eo-review` 方案与代码审查、以及 `eo-loop` 多 change 序列或并行批合流收口的独立 `eo-review` 核验（总控自身仍只消费路由事实，不读完整 diff）
- 为什么：「物理文件不相交」消不掉语义耦合，单步审查被局部规格锚定会漏掉同构旁路与跨模块状态交接；只塞常驻提示词会被长流程稀释，让总控亲审 diff 又破坏无状态与三不做，双通道加独立审查节点成本最低且各守边界

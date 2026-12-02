---
topic: eo-skills-restructure
status: open          # open | settled | dropped
created: 2026-11-30
updated: 2026-12-01
---

# eo-skills 重构：目录精简、白板、两层主控、观测台

## 要解决什么

接入 eo 的 18 个项目目录各不相同（vault/本地两种放法、四代配置并存、eo-doc 下十几种子目录），文档和 skill 越长越重（单个 change 最多 2432 行，AGENTS.md 最长 311 行）；eo-board/eo-sync 没人用，真正要的是一眼看到"哪里要我拍板"。按四个话题依次改：① 目录精简 + 删 board/sync → ② 白板 → ③ 两层主控 → ④ 观测台。先讨论到足够明确再落地。

## 已定

| # | 决定 | 理由 | 日期 |
|---|---|---|---|
| T1 | eo 的东西全部收进项目内 `eo/` 一个目录，内部按 v4 分域 | fork 项目（sub2api、t3-extend）根目录 docs/ 属于上游；公开仓库可整体软链到私有库 | 11-30 |
| T2 | 决策、调研、路线全部回仓库，不再用 Obsidian vault | board/sync 删除后 vault 只剩镜像作用 | 11-30 |
| T3 | 删 `.eo-project.json` / `.local.json`；skill 前置检查改为"能找到 `eo/`" | 去掉 board/vault 后配置里没有必须的字段 | 11-30 |
| T4 | 删 eo-board / eo-sync / eo-helper、`~/.eo/projects.json`、Obsidian 卡片、`eo-shared/board-github.md` | 伪需求；观测改由话题④的观测台承担 | 11-30 |
| T5 | 删 GitHub issue/PR 同步 | PR 交给话题③的合入流程 | 11-30 |
| T6 | 老项目懒迁移：在哪个项目跑 eo-init，发现旧布局就迁哪个 | 不批量动 18 个项目 | 11-30 |
| T7 | 根目录 `DESIGN.md` 保留，只放 design token | 和 README 职责分离 | 11-30 |
| T8 | 原型放 `eo/prototype/`，不放 tmp | 跨机器协作要看得见 | 11-30 |
| T9 | AGENTS.md 规范：标题定位+当前阶段 / 北极星 / 目录 / 动手前先读 / 红线 / 裁决顺序 / eo 块，固定 7 段、≤80 行，只留一个 ≤8 行的 eo 块；北极星 = 一句可观察的成功状态 + 2–4 条支柱，只经 eo-record 改；老项目由 init 出改写稿，用户确认后替换 | 现在注入块占一半篇幅，北极星和目录指引反被挤后 | 11-30 |
| T10 | 有前端的项目 init 必生成 `ui.md`：Token / 原子与变体 / 复合与骨架 / 页面四层，"第二次出现就抽"，门禁脚本；eo-change 碰 UI 先列需要的原子与变体，缺的排第一批 | 出现过每页各写一套、不抽组件的项目 | 11-30 |
| T11 | eo-change 澄清改 grilling：能查的自己查（可派子 agent），每轮问完"前置已定"的一层、≤6 题、每题带推荐答案；问完复述共识、确认后才写 change.md；小改 0 问 | 成批问对用户更快；替换"每轮 1–2 问" | 11-30 |
| T12 | 跨会话 / 要拆多个 change / 未定做不做的讨论落"议题" `eo/topics/<slug>.md`；能装进一个 change 的直接写进 change.md；同时满足"难撤回、没上下文会让人意外、确有取舍"才进 `decisions.md` | 多会话共享信息；防 decisions.md 膨胀 | 11-30 |
| T13 | backlog 改单文件 `eo/backlog.md`，一行一条带日期和来源；eo-record 写入，eo-change 开单时看相关条目；不留 eo-backlog skill | 没有 Obsidian 看板后不需要一卡一文件 | 11-30 |
| T14 | lessons 能写成规则的进 `handbook/constraints/`，写不成规则的不留 | 一条教训要么约束以后的行为，要么没用 | 11-30 |
| T15 | skill 保留 10 个：init、change、implement、fix、test、review（并入方案审查模式）、loop、archive、record（写决策/规则/待办/议题）、handoff；删 brainstorming、design、doc-manager、recall、backlog | 近 75 天调用量；v4 删掉的 fix（139 次）、archive（29 次）要留 | 11-30 |
| T16 | change 目录：change.md ≤60、implement / change-review / test / review 各 ≤80、acceptance 按需 ≤50；一个文件一个写入方，只写当前状态；evidence.md 不再单独产出（自动项证据进 test.md 或 implement.md） | 并行闸门零写冲突；sub2api 单个 change 2432 行的根因是按轮次追加 | 11-30 |
| T17 | status 改为 draft → confirmed → implementing → verifying → awaiting-human → archived，另有 blocked；去掉 reviewed | 测试与审查并行，一个 verifying 覆盖；awaiting-human / blocked 就是「等你」 | 11-30 |
| T18 | 全局 CLAUDE.md 删掉 tasks/todo.md、tasks/lessons.md 约定；有 eo/ 的项目不再用 tasks/ | 两套记法并存 | 11-30 |
| T19 | eo-skills 仓库删 cli/、全部测试（含口径测试）、根目录 docs/；install.sh 不再链 CLI | 口径测试锁死措辞，妨碍精简 | 11-30 |
| T20 | SKILL.md ≤120 行，eo-shared 每篇 ≤80 行，超了拆进 references/ | v4 的 30–65 行压不下有依据的规则 | 11-30 |
| T21 | 话题①定完先落地：先改 eo-skills 本身，再拿 sub2api 试点迁移，再开话题② | ①是删减重排，与后续话题无依赖 | 11-30 |
| T22 | 通用约束放 eo-skills 仓库 `eo-shared/constraints/`；运行时读，eo-init 不再复制模板；项目篇只写参数并引用，冲突时项目篇为准 | 复制件改了旧项目拿不到；仓库两台机器 pull 即同步、所有 agent 都能读 | 11-30 |
| T23 | 准入：换到同类的另一个项目照做也不会错才进库，只去掉项目名不算 | 用户纠正：要能适配同类项目，不是去名就能用 | 11-30 |
| T24 | 命名：不分类别的按工具或主题（docker、comments、prod-debugging）；只在某类项目成立的加类别前缀（game-ui、game-play、web-ui、gateway-quota） | 用户提出 game- 前缀，按类别拉取复用 | 11-30 |
| T25 | eo-record 写规则时先判通用并拆分，写库在 eo-skills 单独提交；eo-init 按 INDEX「适用」列选引用，刷新时提示删除复制件、提炼可通用规则 | 规则要有消费方 | 11-30 |
| T26 | 白板分两层：`eo/docs` 的 md 四格（怎么工作 / 为什么 / 取舍 / 会坏在哪）是给 agent 的事实来源，归档时照常更新；HTML 白板只在用户说「画白板 X」时生成，标「基于哪个提交」 | HTML 生成费 token；md 便宜且常新 | 11-30 |
| T27 | HTML 白板 = skill 自带模板：引擎与 design token 复制到项目 `eo/whiteboard/_engine/`，每页只写一段 JSON 数据；放 `eo/whiteboard/<模块>.html` 并提交 | 样式不走样、生成省 token、模板升级重画即生效 | 11-30 |
| T28 | Mermaid 与字体先走 jsdelivr，不内置；「现在到哪」不进 HTML，交给观测台和聊天里现算 | 静态快照会过期 | 11-30 |
| T29 | 新增 `eo-whiteboard`：画白板、看白板、考（闭卷答辩）；归档时命中风险信号或新建模块问一句「考一次？」，讲错要弄懂复述，漏掉只记录，不拦归档；白板要求项目有 `eo/` | 方法未验证前不设硬门 | 11-30 |
| T30 | 两层主控不新开 skill：做成 eo-loop 的上一层，入口仍是 `/eo-loop`，细则放 references；开会话的方式做成可插拔基底，含「手动」基底；合入排队的规则写进 eo-shared 一处 | 下层就是现在的 eo-loop；单开 skill 会和 eo-loop 抢触发说法；子 agent 不能再派子 agent，下层只能是独立会话 | 11-30 |
| T31 | 上层的单位叫「线」，和 change 内的 `Batch 2a / 2b` 区分；线清单由上层主控唯一写入，同时是观测台「按线列进度」的数据源 | 「批」在 granularity §6 已有固定含义 | 11-30 |
| T32 | 开线前先在上层会话把各线的 change 问完、确认并提交到 main | 决定集中问一次；隔离 checkout 只带已提交内容（cards #45 落在旧提交上重做） | 11-30 |
| T33 | 同时在跑的线默认 ≤3 条，超过先报预算等点头 | 每条线是一个完整会话，比子 agent 贵得多 | 11-30 |
| T34 | 合入：线主控轮到时在自己 worktree `git merge main` 并当场解冲突（不 rebase），上层主控只做 `--ff-only`；冲突不再「派回引入方」 | 报告引用的提交哈希要保持有效；历史上冲突全由合并的一方当场解，「派回」0 次 | 11-30 |
| T35 | 合前检查：失败项回 main 当前 head 对照，main 上也失败的列出不拦，只有本线新增的失败必须修完 | 历史上每次都靠基线对照放行；重跑是合入的主要成本 | 11-30 |
| T36 | 试跑等用户下次在同一项目有两件互不相干的需求时做 | 现在没有哪个项目手上有两个新确认、互不依赖的 change | 11-30 |
| T37 | 观测台分两层：总览（一行一个项目）+ 项目页（一行一条泳道，列是在做 / 下一步 / 之后 / 积压 / 已完成），同一页面切换；用 eo-dashboard 的 token，不照抄参考截图的布局 | 泳道按项目内模块分，跨项目合不到一张图；用户否了竖排列表与大框「要你拍板」 | 12-01 |
| T38 | 刷新靠本机脚本每 30 秒重算、页面自动刷新，不常驻 agent；第一版覆盖本机与 eve-agent（ssh），27 那台以后 | 事实都在文件、git 与 T3 库里，脚本算不花 token | 12-01 |
| T39 | 「下一件事」来自路线图：出口项按先后排，第一个没勾的就是下一件；当前阶段要做的 backlog 写成出口项；泳道表写在路线图里 | 没有写下来的计划就只能靠 agent 猜；14 个项目里 12 个没有计划 | 12-01 |
| T40 | 会话点了回到原客户端：T3 线程用 `t3extend://threads/<环境>/<线程>`；会话列表取 T3 库里未收尾、非子 agent 的线程 | T3 Extend 只接受这种深链；`t3-thread://` 只在 T3 聊天里有效 | 12-01 |
| T41 | 新增 eo-desk（第 12 个 skill）：开 + 规划；兔村路线图写在 `eo-doc/milestones.md`，不迁移其他目录 | 触发与范围都和 eo-loop、eo-whiteboard 不同 | 12-01 |
| T42 | 停下交回给用户时，回复第一段固定写「**要你做的**」：拍板 / 转告 / 验收 / 动手四种，拍板必带推荐，可加背景；没有就写「不需要你做什么」，纯问答不写。口径在 `eo-shared/reply-contract.md` §1，questioning 的提问、eo-archive 的归档确认、eo-loop 的窗口报告都用它；全局 CLAUDE.md 与 Codex 全局 AGENTS.md 放压缩版（12-01 已加：本机与 eve-agent） | 60 个没收尾的会话里脚本只认得出 7 件在等你，人工清点是 26 件；在等你的会话大多不在 eo 项目里，只有全局配置覆盖得到 | 12-01 |
| T43 | 「要你做的」加 emoji、讲清楚：类型和 emoji 固定配对（❓ 拍板、📣 转告、👀 验收、✋ 动手，标题 📌，没事写 ✅）；写给没看过过程的人，讲事情和后果，命令、路径、提交号、内部术语不进这一段；拍板必带背景和推荐 | 用户：满屏文字会跳过去；上下文不够、讲得太生硬 | 12-01 |
| T44 | 观测台在 macOS 开机自启：`desk.py --autostart on/off`（launchd，进程退出自动拉起）；远端可配 `skip` 排除只是同步副本的仓库 | 手动启动的进程重启电脑就停，页面停在旧数据；eve-agent 的 eo-skills 是本机推过去的副本 | 12-01 |
| T45 | 要用户拍板的一律调提问工具（Claude Code：AskUserQuestion；Codex：request_user_input），不在正文列问题；一次 ≤4 题（questioning 每轮上限由 6 改 4），推荐项第一个标「（推荐）」，题面自带背景，原文放选项预览；「要你做的」只留验收 / 动手 / 转告，补充说明用下一级列表；没有提问工具才退回正文写 ❓ 拍板。观测台直接读 T3 库里没答的卡片 | 用户：正文里的问题满屏文字看不到，卡片才看得见；正文续行会挤成一段（截图）。T3 库已存卡片题面、选项与答复，比解析正文可靠 | 12-01 |
| T46 | 撤掉两层主控（T30–T36、D12），eo-loop 只有一层：一个总控会话直接派 worker；几件互不相干的事同时做，用户自己开几个会话。只留「并行批冲突由合并方当场解」，写进 granularity §6 | 用户：本来没想做多层调度，结果成了 agent 套 agent | 12-02 |
| T30 | 白板视觉取 tldraw / Excalidraw：近白画布、近黑墨线、四种马克笔色与便利贴，深色整张反相；字体用 IBM Plex Sans + 系统黑体，手绘感只留在线条上 | 用户：手写中文字体太花 | 11-30 |
| T31 | 交互：一整张画布，「下一步」边讲边画、镜头跟随；随时拖动缩放看全貌；带目录与全文搜索（荧光笔标命中，回车跳下一处） | 用户要求加搜索 | 11-30 |
| T32 | 布局由引擎自动排，agent 只写内容；页面类型：流程图、时序图、状态图、关键参数表、为什么 / 取舍 / 会坏在哪三组便利贴；标题区放关键数字 | 用户：信息太少，要补系统架构、部署架构、设计方案、关键信息 | 11-30 |
| T33 | 播放按图：打开是总览；点一张图（或目录、数字键）开始讲，「下一步」只在这张图里走，讲完可接下一张，「总览」随时回去；讲图时整张图连同便签留在视野里，其余淡下去。底部说明在左、按钮在右，各自固定宽度；每张图旁边 2–4 张文字便签（数据里的 `aside`），能被搜到 | 用户：按钮位置随说明变、缺图旁说明、不想一路点完整张画布 | 11-30 |
| T34 | 白板硬规则：不写 IP、主机名、账号、密钥、内部 URL，只写角色和流程，需要时写「见手册 §x」；check.py 扫描，扫出即改 | 白板提交进仓库 | 11-30 |
| T35 | 模块篇 `eo/docs/modules/<模块>.md` 固定四节 + 答辩记录表，是白板与答辩的依据；画白板前先把 md 对照代码弄准 | md 是事实，白板是投影 | 11-30 |

目录（T1 + T7 + T8 + T12 + T13 合起来）：

```text
<repo>/
├─ AGENTS.md            ≤80 行，7 段
├─ CLAUDE.md            只有一行 @AGENTS.md
├─ DESIGN.md            有 UI 才有：design token
├─ eo/
│  ├─ docs/             What：README.md 总览（白板放这里，话题②定格式）、milestones.md、modules/
│  ├─ decisions.md      Why：D 条决策日志，冲突时以它为准
│  ├─ backlog.md        待办，一行一条
│  ├─ topics/           议题记录
│  ├─ research/         调研快照，写完不改
│  ├─ prototype/        原型
│  ├─ handbook/         How：INDEX.md（≤35 行）、constraints/（每篇 ≤120 行）、deploy/
│  └─ changes/          INDEX.md + <NN>-<slug>/
└─ tmp/eo/              可随时删，不进 git
```

## 待定

后续话题：
- ③ 两层主控：12-02 撤掉（T46 / D14）
- ④ 观测台：eo-desk v1 已落地（T37–T41）；回复格式 T42 / T43，T43 被 T45 取代；T45 已写进四份全局配置（12-01，本机与 eve-agent）；开机自启 T44。新会话已开始照写（等你 6 → 16）

## 查到的事实

- v4 曾在 eve-agent 机器 `/Users/agent-eve/projects/eo-skills` 的本地分支 `v4`（4 个提交，未推送）；删 2.8 万行，8 个 skill，单篇 30–65 行。12-01 用户确认不要了，分支已删（最后提交 9235786）
- 近 75 天调用次数（Claude Skill 调用 + Codex `$eo-*`）：review 235、test 183、fix 139、implement 103、change-review 60、doc-manager 55、change 33、loop 31、archive 29、project-init 23、brainstorming 22、backlog 20、handoff 9、recall 4、design 4、project-record 0
- 18 个接入项目：8 个 vault、10 个本地 `.eo-project/`；5 个开着 GitHub 同步
- anti 的 AGENTS.md 99 行，约 50 行是 4 段注入块；cmax 311 行
- sub2api 的 `docs/` 大部分来自上游作者；AGENTS.md 与 CLAUDE.md 两份内容完全相同
- grilling 原文：mattpocock/skills 的 `skills/productivity/grilling`；写文档的部分在 `skills/engineering/domain-modeling`（ADR 三条件）

- 观测台现状（11-30 / 12-01）：三台机器 53 个未收尾 T3 会话，26 个真在等用户，22 个不用用户做事；T3 的待答问题和线程状态都分不出谁在等用户；28 个未归档 change 里 18 个两周以上没动；14 个活跃项目里 12 个没有路线图
- T3 Extend 深链 `t3extend://threads/<环境 id>/<线程 id>`（也认 `t3code:`），环境 id 在 `userdata/environment-id`；会话来源：Claude 记录的 `entrypoint`（t3-code / cli），Codex 的 `originator`（T3 Code / codex_exec）

## 产出

- 决策：D7（eo/ 单目录）、D8（删 board / sync）、D9（10 个 skill）、D10（成批提问），见 eo/decisions.md
- 决策：D11（通用约束库）
- 白板：`eo-whiteboard`（画 / 看 / 考，assets 引擎 + scripts/check.py）；第一页 sub2api `eo/whiteboard/clinepass-pool.html`
- 观测台：D13；`eo-desk/`（SKILL.md、assets/desk.html、scripts/desk.py）、`eo-shared/milestones.md`；兔村 `eo-doc/milestones.md` 是第一份路线图；回复格式 `eo-shared/reply-contract.md` §1（T42）
- 两层主控：D12，12-02 被 D14 撤销（lines.md、merge-queue.md、manual 基底、开线节已删；t3-delegate 留作普通节点基底）；granularity §6 保留「冲突由合并方当场解」
- 落地：eo-skills main `0e0779e`；试点：sub2api 迁移完成（`fe0c5f714`，两个读生产手册的集成测试改路径后实跑通过）；通用约束库首批 7 篇，sub2api 调度篇拆成项目参数 + 引用

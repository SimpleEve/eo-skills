---
name: eo-loop
description: |
  eo 流程总控：按用户意图圈一段（入口节点 → 出口节点 → 收敛标准），把 eo-change / eo-implement / eo-archive 及可选闸门（eo-review 方案审查 / eo-test / eo-review 代码审查）派发到可插拔执行基底上推进至收敛，窗口化汇报进度。触发：eo-loop / 串起来跑 / 循环推进到收敛 / 总控调度 / /eo-loop。
  NOT FOR: 单点动作（直接调对应 eo-* skill）；派出去不再监督的完全交接（orca-cli full handoff）；bug 口喷（/eo-fix）。
---

# eo-loop — eo 流程总控

总控只做五件事：**识别、派发、路由、循环、汇报**。三不做：不亲自写代码、不改 change 实质内容、不复述下游流程（节点内部由各 eo-* skill 自治）。

**总控无状态**：流程真相只在 change.md frontmatter 与报告里，会话断了重读即可续。**总控在哪**：用户在哪个会话喊 /eo-loop，哪个会话就是总控。loop 期间 change.md 的状态与勾选由总控写（并行闸门只写各自报告，规则见 [../eo-shared/change-protocol.md](../eo-shared/change-protocol.md)）。

## 前置

仓库根有 `eo/`，没有 → 提示 `/eo-init`。线段涉及已有 change 时定位 `eo/changes/<NN>-<slug>/`（口头引用经 INDEX 解析，见 [../eo-shared/conventions.md](../eo-shared/conventions.md) §1）。

## ① 圈线段

从用户话语确定**入口节点、出口节点、收敛标准**。默认主路 `change → implement → archive`；change 的 `gates` 里挂了闸门就在对应位置插入：方案审查在 implement 之前，测试与代码审查在 implement 之后**同时派发**（各写各的报告、互不读对方）。地图是 conventions §3 状态机。三要素判不出 → 先查偏好文件补缺省；仍缺 → 按 [../eo-shared/questioning.md](../eo-shared/questioning.md) 问一次。

- **入口是已确认的 change 序列**（带「依赖 #N」）：按依赖序串行推进（无标注 = 串行），节点边界 = 观测点
- **随手小改先过 trivial 闸**：按 [../eo-shared/granularity.md](../eo-shared/granularity.md) §2 判定，trivial → 总控直改（要起环境验证才派原 impl worker），`fix:` / `ui:` 前缀，不进状态机；让活跃 change 的 AC 文本与实际不符时顺手就地精化
- **举例措辞**：用户说「比如 / 之类 / 例如」= 形态未定，先回 eo-change 把形态钉下来再派实施，例子不得当定稿进派发 prompt
- **条件式执行守卫**：命中长程、并行、无人值守、高风险、存在开放未知任一条件 → 按 [../eo-shared/goal-contract.md](../eo-shared/goal-contract.md) 在每个节点派发前即时编译控制包（意图与出口 / 证据门 / 运行边界 / 取舍顺序 / 未知权限 / 路由事实），只来自 change.md、报告、git 基线与用户本轮授权，不落盘。Unknown：A 类允许 worker 先做后报；B 类 worker 变更前求裁决、总控合并同窗问题一次交用户；C 类立即停下上交；证据未知只许一次有界探测，仍拿不到 → 结论只能是「未验证 / 阻塞」

## ② 选基底

每个节点的执行者与模型：**本次用户指定 > 偏好文件 > 探测选定**。基底无内置倾向：运行时 `ls references/substrates/*.md`（排除 `_template.md`），按各文件「探测」节确认可用；没指定且偏好未命中 → 列出可用基底供选。开跑前列出「节点 → 基底 / 模型」与依据，问一次「按此跑？」。

## ③ 派发、路由与风险升级

按基底文件「派发」节交出节点。worker 完成后只读**路由事实**：frontmatter 状态、预期工件、报告结论、未决条目。正常路径不打开完整 diff、不重跑节点命令。

**无风险即推进**。只有可指认的风险信号才升级核查（主观不信任不算）：frontmatter、工件、报告、完成声明互相冲突；必需工件缺失或有未提交交付改动；有证据显示越权或越界写文件；AC、安全、权限、数据或不可逆动作发生计划外变化；worker 上报 Unknown B / C、证据未知、阻塞；同一交付被打回后重复同类异常。升级只处理信号对应的范围；同一节点打回 2 次仍不合格 → 问用户（无人值守模式走下方「打地鼠裁决门」收口，不无限重派）。总控不得亲自实施、改测试、兼任审查。

**状态由总控写**：派闸门 → `verifying`；报告有未决阻塞项 → `implementing` 并派修复；闸门全过且有人工项 → `awaiting-human`。

**并行派发**（判据见 granularity §6）：派发前做文件集机械校验，不过就降级串行；一个并行 worker 一个 worktree，同层收口后指派其一合并并跑合流检查；并行 worker 超过 2 个先报数量与预算，等用户点头。

## ④ 收敛与反馈

收敛 = 出口节点达成 + 所有报告无未决阻塞项。没收敛：

- 报告有未决 P0 或测试失败 → 原 impl worker 走 /eo-fix 循环内分支（修复写进 implement.md「修复回执」）→ 回**原**闸门增量复核；未决 P1 默认不阻塞，记入 `eo/backlog.md` 延后（除非用户显式要求清 P1）
- 人工验收打回 → 同上；方案需实质修订 → eo-change 回炉

**跨批合流核验**（[../eo-shared/change-hygiene.md](../eo-shared/change-hygiene.md)）：线段包含 ≥2 个关联 change 序列或同层并行批，且触及共享模块或跨批状态交互时，单批审查与归档之外，在合流收口前可派**独立 `/eo-review` 代码审查 worker**（与各批 impl worker 隔离，基线覆盖整段合流区间，不局限于单张 change.md 局部视角）核验共享事实源一致性、同构对称路径与「上游新输出 → 下游状态输入」组合边界；总控自身仍只读该节点的路由事实，不打开完整 diff 兼任审查。发现阻塞项照走上方 `/eo-fix` 回路。

**打地鼠裁决门**：
- **交互模式**：同一 change 修复 ≥2 轮且各轮失败位置互不相同，或修复 ≥3 轮 → 停下用提问工具给用户四选一（[../eo-shared/reply-contract.md](../eo-shared/reply-contract.md) §1.1）：a) 全链审查（链路类缺陷缺省推荐）b) 继续逐点修 c) 卡点检查（新鲜上下文做根因分类）d) 回炉。总控不代答、不默认继续。
- **无人值守 / 长程连跑模式**：代码复审硬封顶 **2 轮**（最多 3 轮），第 2 轮派发时强制声明进入增量核销模式（仅核销上一轮 open P0，禁扩面挖历史边缘问题）；达上限后若剩余 P0 落入 `eo-review` P0 负面清单（非安全越权 / 明文泄露 / 数据损毁 / 主链路阻塞红线），授权总控写明理由**裁决降级为 P1 记入 `eo/backlog.md` 并放行**，并在窗口汇报顶部标亮供事后复核；确属红线的真 P0 → 挂起当前 change 标 `blocked` 转下一独立单或停等用户，绝不允许自动空转第 4+ 轮。

收敛时按 [references/reporting.md](references/reporting.md) 发完整交付汇报。

## 节点清单

| 节点 | 消费 | 产出 |
|---|---|---|
| eo-change | 意图 / 回炉反馈 | change.md（用户确认后 confirmed） |
| eo-review 方案审查（闸门） | draft / confirmed 的 change.md | change-review.md |
| eo-implement | confirmed 的 change.md | 代码 + 测试 + implement.md（implementing） |
| eo-test ∥ eo-review 代码审查（闸门） | 实现后的代码 | test.md / review.md |
| eo-archive | implementing / verifying / awaiting-human | archived + 活文档回写 |

## 执行基底

一个基底一个文件，在 `references/substrates/`，每个必须含五节（照 `_template.md`）：探测 / 派发 / 等待与观测 / 回收 / 已知陷阱。运行时新学的坑记 `~/.eo-skills/loop/traps/<基底名>.md`。

- **只走交互式通道**：总控会话内 subagent，或 orca 交互终端 + dispatch。严禁 `codex exec`、`claude -p` 等一次性调用承载节点
- **派发 prompt 写目标不写步骤**：节点 skill 名、change 目录路径、本轮收敛标准、必要输入；命中执行守卫再附控制包；不要求中途回报。回归范围按影响面（只写受影响的测试与常规绿灯），全量回归在线段收口时单独派一次
- **worker 按角色复用**：一个 change 内同角色跨轮次复用（修复回原 impl worker，复核回原闸门）；跨角色必须隔离（test / review 绝不复用 impl worker）；换到下一个 change 一律重建，闸门结论不跨 change 继承；同 change 内仅在换模型、上下文污染或不可达时重建

## 可观测与经验沉淀

- 一切等待窗口化，单窗 ≤10 分钟；窗口到期或到观测点必发进度报告，首先回答「要不要你裁决」。格式见 [references/reporting.md](references/reporting.md)
- 偏好、陷阱、收口流水存 `~/.eo-skills/loop/`，按「这是谁的属性」分层：项目偏好、基底陷阱、通用陷阱、收口流水。格式与读写纪律见 [references/preferences-format.md](references/preferences-format.md)；偏好只填补用户未指定的空位，且开跑前必须确认

## 事实说明

- codex 的 skill 前缀是 `$` 不是 `/`；模型与 effort 是启动参数，中途不可切换
- worker 的完成声明 ≠ 状态推进；状态真相只在 frontmatter 与报告
- review 结果不授权总控动手修——修复一律派回原 impl worker

---
name: eo-change
description: |
  发起变更：先把事实查清、把决定问完，再产出一页 change.md（解决什么问题 / 完成后看到什么 / 怎么验收 / 怎么拆）。讨论装不进一个 change 时落议题文档。触发：新增 / 加功能 / 增强 / 重构 / 想做个… / change / /eo-change。
  NOT FOR: bug 修复（走 /eo-fix）；trivial 小改（本 skill 会主动短路成直改）。
---

# eo-change — 发起变更

change 是**过程工件**：起草期承载澄清与拆解，实施期承载进度，归档即冻结，不合并回任何文档。目录与文件协议见 [../eo-shared/layout.md](../eo-shared/layout.md)、[../eo-shared/change-protocol.md](../eo-shared/change-protocol.md)。

## 前置

仓库根有 `eo/`。没有 → 提示先跑 `/eo-init`（发现 `.eo-project.json` / `eo-doc/` 旧布局同样提示，init 会迁移）。`eo/changes/` 不存在时建好并写 INDEX 骨架。

## 第一步：分流

1. **trivial → 直改**：按 [../eo-shared/granularity.md](../eo-shared/granularity.md) §2 判据，满足即告诉用户「这不值得开 change，直接改」，改 → 验证 → `fix:` / `ui:` 提交，本流程结束
2. **更新还是新开**：明显是某个未归档 change 的精化 → 提议就地更新那个 change（判据见 granularity §3）
3. **已有议题**：用户说的是 `eo/topics/` 里某个议题的后续 → 读它，「已定」直接继承、不重问

## 第二步：查事实（静默）

1. 相关代码：有 `.codegraph/` 先用 codegraph，否则按目录收敛直读
2. `eo/changes/INDEX.md` 最近几条（避免重复或冲突）；`eo/backlog.md` 里相关的条目（开单后从 backlog 删掉这几行，在 §1 注明来源）
3. `eo/decisions.md` 里相关的 D 条；`eo/docs/` 相关模块篇
4. 按 AGENTS.md「动手前先读」表读命中的约束篇目（规则见 [../eo-shared/constraints.md](../eo-shared/constraints.md) §3）
5. 涉及 UI：读 DESIGN.md 与 AGENTS.md 表里 UI 那一行的约束（项目篇 + 通用篇），盘点这次需要的原子组件与变体哪些已有、哪些要新建
6. 涉及外部世界：先查 `eo/research/`

## 第三步：澄清（问到前沿为空）

按 [../eo-shared/questioning.md](../eo-shared/questioning.md) 全文执行：事实自己查（必要时有界调研），决定成批问——每轮问完前沿、≤6 题、每题带推荐答案；视觉方向必给对比原型选项，破坏性变更每次必问。前沿为空后复述共识，用户确认再往下。

**讨论装不进一个 change**（要拆成多个 change、跨会话、还没决定做不做）→ 按 [../eo-shared/topic.md](../eo-shared/topic.md) 建或更新议题文档，每轮问答后更新「已定 / 待定」。收口时把要做的拆成 change 序列（第一个 = MVP，依赖按 granularity §6 标），逐个回到第四步。

## 第四步：风险信号

过一遍 granularity §5 清单，**显式播报命中 / 未命中及理由**，命中的建议挂对应闸门（方案审查、测试、代码审查），用户一个词豁免。jev 可用时按 [../eo-shared/jev-gate.md](../eo-shared/jev-gate.md) 挂钩点 1 复判、与自判取并集；不可用就播报一句「jev 复判未执行」。挂上的闸门写进 frontmatter `gates`，豁免写进「风险与开放问题」节。

## 第五步：先写 AC，再拆 TODO

1. **§2 AC**：按 [../eo-shared/ac-spec.md](../eo-shared/ac-spec.md)——演示脚本口吻、谁验、是否阻塞、至少一条异常路径；单条阻塞 AC 聚焦当前阶段主链路与核心红线，禁长句堆砌多重极端容错子条件（高阶容错与极端对抗放 §5 或 backlog/后续阶段）。AC 定不下来说明澄清没到位，回第三步
2. **§4 拆批**：每条 TODO 一行三要素（描述 / 文件 / 对应 AC），禁止占位；Batch 1 = MVP；互不干扰的批标 `Batch 2a / 2b`（判据见 granularity §6）。**UI 改动**：缺的原子组件与变体排进第一批，页面批在后
3. **粒度自检**：数 TODO、`wc -l`，超硬上限拒绝确认，按 AC 分组拆成 change 序列

## 第六步：写入并对齐

1. 定身份：slug 查重，`seq` = 现有最大号 +1，目录 `<NN>-<slug>/`（规则见 [../eo-shared/conventions.md](../eo-shared/conventions.md) §1）
2. 按 [references/change-template.md](references/change-template.md) 写 `change.md`（`status: draft`，≤60 行）
3. **探针对齐**：在对话里亮出 §1 + §2，不甩文件路径让用户通读——目的是尽快暴露分歧。用户否 → 就地改再亮
4. 用户确认 → `status: confirmed`；更新 `eo/changes/INDEX.md`（顺手查 seq 重号，30 天没动的未归档条目提醒一行）；有路线图 → 按 [../eo-shared/milestones.md](../eo-shared/milestones.md) §3 认领出口项
5. 提示下一步：挂了方案审查 → `/eo-review <change> 方案审查`；否则 `/eo-implement <change>`；想一口气跑完 → `/eo-loop`

## 回炉（方案本身要改）

前提：`status` 为 implementing / verifying / awaiting-human。

1. 先过 granularity §3：意图本质变化 / 重叠 <50% / 原 change 可独立收尾 → 新开 change，不回炉
2. `status → draft`，修订 §1–§5
3. 新旧 AC 逐条对照：语义不变的保留勾选；受影响的取消并注「回炉待复验」；人工项按 [../eo-shared/acceptance.md](../eo-shared/acceptance.md)「失效与重置」处理
4. 已有的 change-review.md / test.md / review.md 顶部加一行 `> 方案回炉（<日期>），本报告结论作废`
5. 用户重新确认 → `confirmed`，回 /eo-implement 从首个未勾批续走

措辞微调、意图不变的就地补 AC 不算回炉：直接改，不动状态与勾选。

## changes/INDEX.md 格式

```markdown
| # | change | 类型 | 状态 | 日期 | 摘要 |
|---|---|---|---|---|---|
| 14 | [batch-export](14-batch-export/change.md) | feature | confirmed | 2026-11-30 | 一句话（= frontmatter summary；有依赖写「依赖 #12」） |
```

## 关键约束

- **先问完再写**：前沿不空不落 change.md；用户喊停时剩余项标「（假设）」
- **AC 先于 TODO**，每条 TODO 映射到 AC
- **change.md ≤60 行**，超了先压缩措辞，再不行拆序列
- **风险信号必播报**，豁免留痕
- **无 `fix` 类型**；bug 走 /eo-fix
- **status 由 skill 写**，用户不手改；change 阶段不写代码

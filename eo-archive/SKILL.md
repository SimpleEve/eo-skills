---
name: eo-archive
description: |
  归档 change：过四问验收门、发交付汇报、结算工作区为 commit、冻结 change 目录、回写活文档（milestones / docs / AGENTS.md 当前阶段 / backlog / 议题）。触发：归档 change / archive / /eo-archive。
---

# eo-archive — 变更归档

归档 = **把世界结算成 commit，冻结 change 目录为审计历史，再把系统的当前状态写回活文档**。change 目录内容不合并回任何文档；活文档只写「现在是什么样」。

## 前置

- 仓库根有 `eo/`；`eo/changes/<change-id>/change.md` 存在
- `status` 为 implementing / verifying / awaiting-human（旧值 `reviewed` / `done` 视同 verifying，顺手改写）。draft / confirmed → 指出当前环节；已 archived → 直接告知

## 第一层：四问验收门（唯一硬门）

1. **工作区无本 change 的未提交交付改动**；有 → 先结算成 `[<slug>]` commit
2. **§2 逐条核对**：
   - **自动项**：要有证据——implement.md「自验」节 / test.md（挂了测试闸门）/ 当前重跑。没有 → 当场重跑补齐，或与用户确认豁免
   - **人工项**：按 [../eo-shared/acceptance.md](../eo-shared/acceptance.md)——非空则 acceptance.md 必须存在且与人工项一一对应；用户勾的直接有效，agent 代勾须有确认记录；验收基线之后有改变人工项行为的提交 → 受影响项按未勾
   - **阻塞项不通过或未验** → 禁止归档，三选一：**补齐**（推荐：回 /eo-fix 循环内分支或 implement，status 置回 implementing）/ **显式豁免**（写进「风险与开放问题」节，验收单同项标豁免）/ **终止归档**
   - **非阻塞项不通过** → 记入 `eo/backlog.md`，不挡归档
3. **闸门核验**：frontmatter `gates` 里每个闸门的报告都在且结论通过（无 open 的 P0 或测试失败项，`waived` 与默认延后的 P1 不阻塞，除非用户显式要求清 P1）；缺失或不通过 → 提示补跑或显式豁免
4. **brief 与最终交付一致**：不符就地改写（写法见 [../eo-shared/change-protocol.md](../eo-shared/change-protocol.md) §3）
5. **交付汇报与确认提问同条发出**：
   - 回复契约四条（[../eo-shared/reply-contract.md](../eo-shared/reply-contract.md)），「主要产出」引用已有证据：implement.md 的入口与自验、test.md 结论、`shots/` 截图、acceptance.md——引用不重建
   - 列出第四层将要回写的内容（哪几行进 backlog、哪篇 docs 要改、milestones 勾哪项）
   - 命中风险信号或新建了模块 → 加问一句「考一次？约 10 分钟」（按 /eo-whiteboard「考」进行），用户一个词就跳过；改到的模块已有白板 → 提一行「白板落后，要更新说一声」，不自动画
   - 汇报发出后，用提问工具问「归档吗」（写法见 reply-contract §1.1）；还有未勾人工项 → 选项里加「先带我验收」，选了就逐项走

## 第二层：工作区结算

1. `git status`；属于本 change 的未提交改动 → 提交，message 带 `[<slug>]`
2. 无关的脏改动留在原处；两类混在同一文件分不开 → 停下问用户怎么拆

## 第三层：冻结

1. 从 `base_commit..HEAD` 按 `[<slug>]` 归集提交；单个直取，多个列出请用户确认；有无前缀夹杂提交时请用户圈定
2. frontmatter 写 `commits: [<区间>]`（只做审计）、`status: archived`（不可逆）
3. 更新 `eo/changes/INDEX.md` 对应行，顺手查 seq 重号（见 [../eo-shared/conventions.md](../eo-shared/conventions.md) §1）

## 第四层：回写活文档

按第一层播报过、用户确认过的清单执行，没有的项跳过：

1. **backlog**：implement.md / test.md / review.md 非阻塞观察及延后 P1 里去向为「记入 eo/backlog.md」的，加上 §2 不通过的非阻塞项，各追加一行（日期 + 一句话 + 来源 `#NN`）
2. **eo/docs/**：本 change 改变了某模块「现在怎么工作」→ 更新 `eo/docs/modules/<模块>.md` 对应节（四节格式见 [../eo-shared/layout.md](../eo-shared/layout.md) §6）；新模块就新建一篇并在 `eo/docs/README.md` 挂一行。只写现状，不写过程
3. **milestones**：change 属于某个阶段 → 勾 `eo/docs/milestones.md` 对应出口项；阶段全部完成 → 状态改完成、下一阶段改进行中，更新 AGENTS.md「当前阶段」行（格式见 [../eo-shared/milestones.md](../eo-shared/milestones.md)）
4. **议题**：change 来自某个议题 → 在议题「产出」节标记完成；议题的 change 全部归档 → `status: settled`
5. **值得沉淀的规则或决策**：踩过的坑能写成「下次做 X 要 Y」、或定下的取舍满足进 decisions.md 的三条件（见 [../eo-shared/topic.md](../eo-shared/topic.md) §3）→ 提议 /eo-record，用户点头才写

第三、四层的文档改动合成一个收尾 commit：`[<slug>] 归档`。

## 速报

```
归档完成：<slug>
- 四问核对：自动项 <n>/<n> 有证据；人工项 <m>/<m> 已勾；豁免 <k> 项
- commit 区间：<...>（N 个提交）
- 回写：backlog +<x> 行；docs <篇>；milestones <项>；议题 <slug>（无则省略）
```

## 关键约束

| 约束 | 说明 |
|---|---|
| change 目录冻结 | 归档后只读；后续问题走 /eo-fix 或新 change |
| 四问门禁 | 阻塞项未过必须三选一，不静默放行；非阻塞项记 backlog 可放行 |
| 交付汇报硬步骤 | 确认提问前必发交付汇报，与确认同条消息 |
| 闸门核验 | 挂了的闸门报告缺失或不通过 → 补跑或豁免 |
| 活文档只写现状 | docs / milestones / AGENTS.md 写「现在是什么样」，过程留在 change 目录 |
| 一次一个 | 多个待归档时逐个走完四层 |

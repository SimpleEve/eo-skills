---
title: loop 收敛后小改的硬控解除（trivial 直改边）
tags: [eo-loop, eo-fix, granularity, 证据链, 工作流]
created: 2026-08-11
updated: 2026-08-11
status: settled
summary: >
  loop 一轮收敛后外观类小改被迫重走完整 change→test→review，根源是 `[<change-id>]` 前缀提交推进 H 使证据过期；
  方向定为 A+B+D：eo-loop 加 trivial 直改边 + eo-fix 红线措辞收窄 + conventions 明文文本同步姿态，放弃证据键豁免（C）。
---

# loop 收敛后小改的硬控解除（trivial 直改边）— 头脑风暴记录

> 日期：2026-08-11
> 触发点：用户在 eo-loop 一轮 change→test→review 完成后发现 UI 小问题，随手提了修改，却被迫重走完整 change 流程，感觉太重。

## 背景与动机

eo-loop 总控场景下，用户在主控会话随手提的小修改（外观类为主）缺少轻量落点：总控倾向按状态机派发节点，小改被放大成完整 change 周期。用户同时提出观察：change 已退化为 plan 而非设计文档，不应在 change 文本维护上投入过重。

## 核心问题

小改（外观/文案/样式类）在 loop 上下文中的合法轻量路径是什么，且不破坏证据链的机械可判性。

成功后的方向级 Outcome：用户在总控会话随手提一个外观小改，总控一句话判 trivial、直改、`ui:` 前缀提交，状态机与 `(plan_revision, H)` 证据键零扰动；agent 不再把「这个颜色应该深一点」路由去开 change。

## 讨论要点

### 观点 1：硬控的根源是 commit 前缀 → H → 证据过期链
- 论据：`H` = 本 change 最后一个 `[<change-id>]` 前缀的业务提交。review 通过后顺手改一行 CSS 并带 `[<change-id>]` 前缀 → H 前进 → Review 基线过期 → archive 第二层校验拦回 → 强制复审。一行 CSS 触发一轮 review。
- 论据（逃逸口已存在）：`ui:`/`fix:` 前缀（不带 change-id）的提交不推进 H；granularity §2 trivial 直改、eo-change 步骤 3 短路、eo-fix 快路、eo-change 就地精化（不动 `plan_revision`）均已存在——路铺好了，只是 loop 里没人告诉 agent 走这条。
- 结论：问题不是缺机制，是缺路由规则。

### 观点 2：change 是活跃期的 plan，不是设计文档
- 论据：用户观察 change 已退化为 plan；eo-change SKILL.md:125 已有「回炉与就地精化的边界」——意图不变的就地修订不动 `plan_revision`、不走回炉。
- 反驳（反向风险）：`plan_revision` 是 fix 计数、change-review 轮数、wont-fix 豁免的分界；若「顺手改文本」扩大到实质改动 AC，熔断与豁免体系被架空。边界必须留在「意图不变」。
- 结论：同意，且把该姿态从 eo-change 提升到 conventions 明文（D），让 loop 控制包编译与 test/review worker 不把文本同步当 revision 信号。

### 观点 3：给证据键加 trivial 豁免（方案 C）不可取
- 论据：`(plan_revision, H)` 的机械可判性是整个防伪体系的根基；开「语义豁免」口子后 archive/loop 的所有校验都要做语义判断，机械性丧失。
- 结论：放弃 C。用 commit 前缀路由（A）分流，比污染 H 的定义干净。

## 方向对比

| 方向 | 优势 | 劣势 | 当前阶段适合度 |
|------|------|------|--------------|
| A. eo-loop 加 trivial 直改边 | 直接解决痛点；复用既有 §2 判据；证据链零扰动 | trivial 判定权交给总控，存在稀释风险 | ✅ 主干 |
| B. eo-fix 红线措辞收窄 | 消除与 granularity §2 的措辞张力；防 agent 过度路由 | 不改行为只改措辞，依赖 agent 遵守 | ✅ 配套 |
| C. 证据键 trivial 豁免 | 表面最省事 | 破坏机械可判性根基 | ❌ 放弃 |
| D. 「文本同步不动 revision」提升为 conventions 明文 | 固化「change 是 plan」姿态；防 worker 误判 | 纯文档对齐 | ✅ 配套 |

A 的风险缓解：§2 四判据机械性够强（不改功能语义、不动接口、无权衡、单会话），`ui:` 前缀留痕可审计，误判代价约等于零（下次 doc sync 收割时发现无归属改动）。

## 关键决策

| # | 决策面 | 候选 | 钉的结论 | 理由 | 依据/翻案条件 |
|---|--------|------|---------|------|--------------|
| 1 | 小改类型画像 | 纯外观为主 / 常带行为变化 | 纯外观为主（用户确认） | 决定方案重心落在 trivial 直改边而非新档 | 若行为变化类小改变多，重开讨论 loop 内「就地精化+轻验证」边 |
| 2 | 修在哪个层 | A loop 路由 / B fix 措辞 / C 证据键豁免 / D conventions 明文 | A+B+D，放弃 C | C 破坏机械可判性；A 复用既有判据零扰动；B/D 是措辞对齐 | — |
| 3 | trivial 判定权归属 | 总控判 / 强制派 worker 判 | 总控一句话判 | 判据机械性够强；误判代价≈0 且可审计 | 若发现总控稀释判据（行为变化也走直改），收紧为强制二次确认 |
| 4 | change 文本维护边界 | 任意顺手改 / 仅意图不变的同步 | 仅意图不变的同步不动 revision；意图变了走回炉 | plan_revision 是熔断与豁免体系的分界，不能被文本编辑架空 | — |
| 5 | trivial 边里前缀规则的位置 | eo-loop 内联写死 / 引用共享层 | 引用共享层，eo-loop 零硬编码 | commit 前缀规则单一来源 = conventions §2.5，trivial 判据单一来源 = granularity §2；eo-loop 只写路由规则，两处均以引用方式消费，规则随时可改 | — |

## 决策与分流

| 结论 | 决策 | 去向 | 备注 |
|------|------|------|------|
| A+B+D 三处修改 | ✅ 直改落地（用户裁决，不走 change） | 已实施：eo-loop trivial 闸 / eo-fix 红线收窄两处 / conventions §2.5+§3 | 2026-08-11 落地 |
| C：证据键 trivial 豁免 | ❌ 放弃 | — | 破坏机械可判性 |
| 行为变化类小改的轻量边 | ⏸ 搁置 | 观察中 | 决策 #1 翻案条件触发时重开 |

> 用户裁决（2026-08-11）：三处均为 skill 文档级修改，按直改落地，不开 change。下方 change 序列草案随之作废，留档备查。

## change 序列草案（捕获出口产出时适用）

| # | 草案标题 | type | 引用的已钉决策 | AC 草稿要点 | 备注 |
|---|---------|------|--------------|------------|------|
| 1 | （MVP）loop 小改 trivial 直改边 | feature | #1 #2 #3 #4 #5 | ①eo-loop 加路由规则：总控收到随手小改 → 引用 granularity §2 判档，trivial → 直改（提交前缀引用 conventions §2.5，不内联），不进状态机不产工件；②eo-fix 红线收窄为功能语义/交互逻辑变更才必须 change，纯外观期望变更归 trivial；③conventions 明文「活跃期意图不变的 change 文本同步不动 plan_revision」 | 单 change 即可覆盖三处，均为文档级修改 |

## 开放问题

- 总控直改 vs 派原 impl worker 顺手改的执行分工：倾向「改动总控自己能完成就自己改，需要跑环境验证才派 worker」，实施时按基底文件落定。分流：执行期 A 类。

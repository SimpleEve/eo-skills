---
tags: [coding-agent, skill, implement, test, tdd, context-rot]
date: 2026-08-04
summary: 四个代表性 skill 体系没有统一归属；主流做法是实施者保留快速反馈，独立测试角色承担覆盖补缺与 E2E，gstack 明确用新鲜上下文隔离覆盖审计
---

# implement 与 test 职责边界竞品调研

> 调研日期：2026-08-04
> 决策用途：判断 eo-implement 是否应继续编写测试，以及如何在不丢失快速反馈与测试锁定的前提下降低实施上下文负担。
> 范围：Superpowers、GitHub Spec Kit、gstack、BMAD-METHOD 四个当前活跃的 coding-agent / skill 工作流。只核对官方仓库一手文件，不把搜索摘要当证据。

## 结论

1. **竞品没有形成“所有测试都归 implement”或“所有测试都后置”的统一答案。** 四个样本里，Superpowers、Spec Kit、BMAD 都让实施者承担至少一部分测试编写；gstack 则把覆盖补缺放到交付期的新鲜子上下文。
2. **最稳定的共同点是快速反馈仍贴近实现。** 即便另设 QA / coverage 阶段，实施者仍须运行聚焦测试或满足测试先行任务；没有样本主张实现者写完代码后完全不验证、把第一次反馈留给下游。
3. **独立测试角色主要承接“广度与异质视角”，不是简单重写基础测试。** BMAD 的独立 QA 面向已实现代码补 API / E2E；gstack 的独立 coverage subagent 从 diff 补遗漏路径；Superpowers 则以独立 reviewer 检查实现与测试，但不代跑测试。
4. **上下文隔离是有明确竞品先例的。** gstack 在 `/ship` 中明确把 coverage audit 派给 fresh-context subagent，并把理由写成 `context-rot defense`。这支持“测试补缺不应继续堆进实现者上下文”，但不能证明“所有测试都应后置”。

## 证据矩阵

| 体系 | 基础测试谁写 | 测试何时写 / 跑 | 独立角色做什么 | 对职责设计的信号 |
|------|--------------|----------------|----------------|------------------|
| Superpowers | implementer | 实现任务内；TDD 时先红后绿，迭代跑 focused test，提交前跑 full suite | task reviewer 审规格符合度与测试质量，不替 implementer 重跑 | 强反馈回路优先；测试与实现同上下文，独立性落在 review |
| GitHub Spec Kit | `/speckit.implement` 执行 test tasks | 测试默认可选；一旦规格要求或采用 TDD，测试任务必须先于实现并先失败 | 核心模板未定义独立 tester | 测试是否存在由规格决定，但存在时仍属于 implementation pipeline |
| BMAD-METHOD | developer / implementation worker 写基础测试并执行 test-first | 实施阶段 red-green-refactor，并审计 I/O 与边界矩阵是否有通过的测试覆盖 | 独立 QA skill 为已实现功能生成 API / E2E 测试；code review 另立 | 典型分层：基础反馈归开发，广覆盖与系统测试归 QA |
| gstack | `/ship` coverage subagent 可补测试；`/qa` 可补回归测试 | 主要在代码完成后的 ship / QA 阶段；coverage audit 读取实际 diff | fresh-context coverage audit、浏览器 QA、review specialist | 最支持后置补缺与上下文隔离，但测试更偏“代码路径覆盖”，需另有 AC 防止只确认现状 |

## 一手来源

### Superpowers

- [implementer prompt（固定提交）](https://github.com/obra/superpowers/blob/44c9b2d6e889982ac18c27d05a19fefe335194e1/skills/subagent-driven-development/implementer-prompt.md#L34-L48)：implementer 的工作明确包含 `Write tests`、验证实现、迭代跑 focused test、提交前跑 full suite。
- [同一 prompt 的修复协议](https://github.com/obra/superpowers/blob/44c9b2d6e889982ac18c27d05a19fefe335194e1/skills/subagent-driven-development/implementer-prompt.md#L109-L113)：修复仍由 implementer 重跑覆盖测试；reviewer 不替其重跑，报告作为执行证据。
- [TDD skill（固定提交）](https://github.com/obra/superpowers/blob/44c9b2d6e889982ac18c27d05a19fefe335194e1/skills/test-driven-development/SKILL.md)：对 feature、bugfix、refactor、behavior change 默认强制先写失败测试。

### GitHub Spec Kit

- [tasks template（固定提交）](https://github.com/github/spec-kit/blob/ab468c4db7d760cb15238a3718d85a2803921837/templates/tasks-template.md#L10-L14)：测试任务默认是可选项，只在规格明确要求时生成。
- [同一模板](https://github.com/github/spec-kit/blob/ab468c4db7d760cb15238a3718d85a2803921837/templates/tasks-template.md#L83-L88)：若包含测试，要求先写并确认失败。
- [implement command（固定提交）](https://github.com/github/spec-kit/blob/ab468c4db7d760cb15238a3718d85a2803921837/templates/commands/implement.md#L146-L156)：`/implement` 自己按顺序执行 test tasks，再执行对应 implementation tasks。

### gstack

- [`/ship` coverage audit（固定提交）](https://github.com/garrytan/gstack/blob/a3259400a366593e0c909dd9ac3e59752efd2488/ship/sections/test-coverage.md#L3-L7)：覆盖审计必须派到 fresh-context subagent，明确理由是 `context-rot defense`。
- [同一 coverage audit](https://github.com/garrytan/gstack/blob/a3259400a366593e0c909dd9ac3e59752efd2488/ship/sections/test-coverage.md#L153-L170)：审计实际 diff 后为未覆盖路径生成单元、集成或 E2E 测试。
- [`/ship` test bootstrap](https://github.com/garrytan/gstack/blob/a3259400a366593e0c909dd9ac3e59752efd2488/ship/sections/tests.md)：若项目无测试框架，交付阶段会建立框架并为既有代码生成首批真实测试。

### BMAD-METHOD

- [developer agent（固定提交）](https://github.com/bmad-code-org/BMAD-METHOD/blob/05e295f48e9176de4e457204325b0444ab185a0f/src/bmm-skills/agents/bmad-agent-dev/SKILL.md#L8-L10)：developer 明确采用 test-first 的 red-green-refactor 纪律。
- [implementation step（固定提交）](https://github.com/bmad-code-org/BMAD-METHOD/blob/05e295f48e9176de4e457204325b0444ab185a0f/src/bmm-skills/ship/bmad-build/step-03-implement.md)：实施结束前须确认任务与 AC 完成；若规格有 I/O 与 Edge-Case Matrix，每行必须有实际运行通过的测试覆盖，缺口在本阶段修正。
- [独立 QA skill（固定提交）](https://github.com/bmad-code-org/BMAD-METHOD/blob/05e295f48e9176de4e457204325b0444ab185a0f/src/bmm-skills/ship/bmad-qa-generate-e2e-tests/SKILL.md#L6-L10)：QA 面向已实现代码生成 API / E2E tests，且角色只写测试，不做 code review / story validation。

## 对决策的影响

### 已验证事实

- 三个样本把聚焦测试或 TDD 放在 implementation pipeline；一个样本把系统性覆盖补缺放在 fresh-context 的 ship 阶段。
- “实现者运行测试”与“实现者拥有测试资产编写权”是两个不同问题；竞品普遍保留前者，对后者采取分层。
- 独立 tester 的价值主要来自不同上下文、覆盖广度与用户视角，而不是把 implementer 已经写过的同一测试再写一遍。

### 推断

- 对 eo 更合适的切口是：**保留 implement 的快速验证责任，移走新增永久测试资产的所有权**；轻档的锁定测试若仍需要，应交给独立新鲜上下文前置生成，而不是简单取消或全部后置。
- 单纯把测试全放到实现后，会缩小 implement 上下文，却也会让第一轮可执行反馈变晚，并增加测试按现有实现“描形”的确认偏差。

### 仍未知

- 四个样本不足以代表全部 coding-agent 生态；“混合分层是行业多数”置信度为中等，不宜写成行业定律。
- 没有 eo 实际 session 的对照数据证明测试编写是 implement 跑偏的主要原因。需要以 implement 输入 token、读取文件数、review 打回类型、总 token / 时延做试点对比。
- 如果试点证明角色隔离带来的重复读码成本高于实现质量收益，应保留同 worker TDD，但把测试规则做按需加载，避免静态上下文膨胀。

## 置信度与翻案条件

- 一手文件内容：高置信度，均固定到 2026-08-04 获取的提交。
- “适合 eo 的职责切口”是基于竞品与当前 eo 结构的设计推断：中高置信度。
- 翻案条件：若 eo 的真实对照实验显示同一 implementer 写聚焦测试显著减少返工，且上下文 / token 增量很小，则不应全面移走测试资产编写权；只需把系统性覆盖补缺继续留给 eo-test。

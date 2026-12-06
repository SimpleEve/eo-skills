---
name: eo-fix
description: |
  缺陷修复唯一入口：口喷 bug 定位直修；implement-test-review 循环内的反馈修复也走本 skill（循环内分支，原 impl worker 执行）。触发：修 bug / 有个 bug / 报错了 / 行为不对 / fix / /eo-fix。
  NOT FOR: 明确的业务变更（走 /eo-change）。
---

# eo-fix — Bug 修复

三层**按需付费**：默认快路 ≈ 直接修 + 30 秒记账；只有要推翻一个「可能是有意的行为」时才取证；只有定位不了才深挖。不触发的层不存在。

## 核心原则

1. **快路优先**：明显缺陷（报错、崩溃、数据错、无争议的逻辑错）不查文档，直接修
2. **推翻行为前必取证**：「应该 / 不应该」类语义分歧，先确认该行为不是有意设计，防止静默推翻已定决策
3. **落点记账不豁免**：修复必须落进体系（勾 AC / commit 前缀）
4. **定位靠代码反查**：症状 grep 源码 + git log 前缀追溯；禁止全局 grep `eo/` 正文
5. **深挖有门**：升级必宣告、结束必还原

## 前置

仓库根有 `eo/`；没有 → 提示 `/eo-init`。修复前按 AGENTS.md「动手前先读」表读命中的约束篇目——同类坑写成规则的，直接给答案或作假设先验。

## 第一步：分诊

| 现象 | 走 |
|---|---|
| 「坏了 / 报错 / 崩了 / 数据不对」，对错无需文档裁决 | 快路：第二步 → 第三步 |
| 「这里应该… / 为什么会… / 这个行为不对吧」，疑似有意实现、涉及业务规则或数值 | 取证路：第二步 → 第四步 |
| 描述弥散、无从下手 | 第二步定位；仍无果 → 深挖（第五步） |

## 第二步：定位

1. **锚定代码**：有报错或 UI 文案 → 直接 grep 源码；没有 → 有 `.codegraph/` 用 codegraph 定位模块入口，否则按目录收敛直读
2. **反查归属**：`git log --oneline -n 20 -- <嫌疑文件>` 看前缀——`[<slug>]` → 相关 change 直达；`fix:` / `ui:` → 直改历史；无前缀 → 存量代码
3. 需要书面期望时只读该 change 的 frontmatter + §2 AC，不通读

代码反查不灵时才扫 `eo/changes/INDEX.md`：先看活跃 change（刚做完的最容易坏），再按关键词扫已归档的；候选 >3 或全无匹配 → 问用户。

## 第三步：快路修复

最小变更修复 → 按 [../eo-shared/change-hygiene.md](../eo-shared/change-hygiene.md) 同步核对共享事实源、同构对称路径与上下游组合边界（防单点止血留旁路漏网）→ 用户给的复现步骤转成回归验证跑通 → 第六步记账。中途发现行为可能是有意的 → 转第四步。

**复现与回归取最低成本层**：修前在该层复现失败，修后在同层验通过。纯逻辑用单测或等价脚本（秒级），接口契约用一次请求，确属集成或 UI 才起环境（纪律见 [../eo-shared/ac-spec.md](../eo-shared/ac-spec.md)）。修复代码注释零溯源。

## 第四步：取证路（只在语义分歧时）

证据按可得性降级：① 用户当下的口述（最高权威）② 相关 change 的 §2 AC ③ `eo/decisions.md` 的 D 条、`eo/docs/` 的设计描述（只能佐证意图，不能裁决代码对错）④ git 归属。

| 取证结果 | 动作 |
|---|---|
| 查无出处，按口述明显是缺陷 | 按快路修 |
| **有意设计**（AC 声明过 / D 条定过 / change 意图明确） | 停手告知「这是 <slug> 特意做的（AC-x）」；用户仍要改：纯外观文案按 trivial 直改并就地精化 AC 文本；涉及功能语义 → 转 /eo-change，带上取证结论 |
| AC 写漏且 change 未归档 | 确认后先补 §2 再修 |
| 记录与代码矛盾 | 以代码为准重判，指出文档过期 |

**守界**：预估改动需要方案权衡或动对外接口（[../eo-shared/granularity.md](../eo-shared/granularity.md) §2）→ 停手建议开 change。

## 第五步：深挖（自动升级）

宣告：「常规定位失败，进入深挖模式：会临时插桩 / 加日志 / git bisect，结束后还原现场。」按 [references/investigation.md](references/investigation.md) 四阶段执行（固定复现 → 假设清单 → 二分排除 → 验证还原），调查记录写 `tmp/eo/fix/<date>-<slug>.md`。根因确认后回第一步定路；根因能写成「下次做 X 要 Y」→ 提议 /eo-record 沉淀成约束。

## 第六步：落点记账（任何路都不豁免）

- 有相关**活跃 change** → 勾涉及的 TODO / AC（人工项不代勾；被弄脏的已勾项按 ac-spec「勾变脏即取消」）；commit 带 `[<slug>]`；影响 acceptance.md 人工项的 → 按 [../eo-shared/acceptance.md](../eo-shared/acceptance.md)「失效与重置」处理；影响入口、行为或截图的 → 同步 implement.md「自验」对应行；顺带更新 `brief`
- 没有 → 直改：commit 带 `fix:`（见 [../eo-shared/conventions.md](../eo-shared/conventions.md) §2）

## 第七步：速报

```
修复完成：<一句话根因>
- 改动：<file:line 级简述>
- 验证：<回归结果 / AC 核对结果>
- 落点：计入 <slug> / 直改（fix: <hash>）
- （取证时）行为出处：<AC-x / D 条 / 查无出处>
- （深挖时）调查记录：tmp/eo/fix/<file>；建议沉淀约束：是 / 否
```

## 循环内分支（test / review / 验收打回的反馈修复）

适用：test.md 有 open 失败项、review.md 有 open P0 / P1、acceptance.md 有「不通过」项。由 /eo-loop 派给**原 impl worker**，或会话内直接调用。完整步骤（熔断检查、免定位、双向取证、写修复回执、交接、卡点检查子流程）见 [references/in-loop.md](references/in-loop.md)。三条要点：

- **只声明 fixed**：修复写进 implement.md「修复回执」节；verified 由原闸门复核时在自己的报告里改，本分支不碰 test.md / review.md
- **修前熔断检查**：同一 change 修复轮次 ≥3，或各轮失败位置互不相同 → 停，交用户裁决
- **根源是方案问题** → 停下转 /eo-change 回炉，不开新 change

## 关键约束

| 约束 | 说明 |
|---|---|
| 明显缺陷不查文档 | 快路不取证 |
| 推翻行为前必取证 | 不取证就改 = 可能静默推翻已定决策 |
| 落点记账不豁免 | 唯一必做项 |
| 验证取最低成本层 | 起环境是最后手段 |
| 修复范围守界 | 超 trivial 量级或需权衡 → 转 change |
| 深挖必宣告、必还原 | 插桩、日志、bisect 结束后全部还原 |
| 需求变更不伪装成 fix | 功能语义的期望变更走 /eo-change，哪怕改动很小 |
| 注释纪律 | 流程溯源（change slug、AC、finding 编号）不进代码注释 |

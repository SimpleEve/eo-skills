---
name: eo-review
description: |
  按需审查闸门，两种模式：方案审查（implement 之前审 change.md：AC 质量、TODO↔AC 映射、前提真实性，产 change-review.md）与代码审查（implement 之后逐条核对 AC + 代码质量与硬约束，产 review.md）。风险信号命中或用户点名时用。触发：review / 代码审查 / 审方案 / 审查 change / 再找双眼睛看看 / /eo-review。
  NOT FOR: 默认主路（无信号时不强制）；修代码（归 /eo-fix）；改方案（归 /eo-change）。
---

# eo-review — 方案审查 / 代码审查（按需闸门）

## 选模式

| 情形 | 模式 | 产出 |
|---|---|---|
| status 为 draft / confirmed，TODO 全未勾；或用户说「审方案」「implement 之前再看看」 | **方案审查** | `change-review.md` |
| status 为 implementing / verifying / awaiting-human，代码已实现 | **代码审查** | `review.md` |
| 实施后发现方案本身不对 | 都不是：走 /eo-change 回炉 | — |

拿不准就问一句。

## 前置

- 仓库根有 `eo/`；`eo/changes/<change-id>/change.md` 存在
- 调用依据：frontmatter `gates` 含 `plan-review` / `code-review`，或用户点名。都没有 → 告知默认主路不需要，确认仍要跑再继续
- **只写自己的报告**：方案审查只写 change-review.md，代码审查只写 review.md；代码审查不读 test.md（与测试互相独立）。规则见 [../eo-shared/change-protocol.md](../eo-shared/change-protocol.md)

## 对抗立场

**默认对象有罪**——目标是推翻它：构造让 AC 失效的输入、让 TODO 卡死的依赖、不成立的前提、实现的反例与边界组合。「没发现问题」不是结论，「试图推翻但失败」才是；报告要列出试过的攻击面，列不出视为没审。

## 严重度

先分清**根因**（`implementation` 实现 / `test-asset` 测试资产 / `requirement` 需求本身）和**级别**：

- **P0**：安全、权限、数据完整性、构建发布阻断，或让阻塞 AC 无法成立
- **P1**：违反项目硬约束——即使当前 AC 仍能通过；或明确的跨端、生命周期、一致性风险，需要本 change 内修
- **P2**：不违反硬约束的可选优化、风格问题

**硬约束来源**：AGENTS.md「红线」、命中的项目约束篇与它引用的通用篇（含 UI 组件分层）、change.md §1 已定决策、对外协议与安全边界。拿不准是不是硬约束 → 读对应篇目；仍不确定按高一级处理并写明依据。例：项目约束写了「页面只组合 components/ui」，页面里手写一套按钮样式就是 P1，不能因为页面能用就降为 P2。

## 方案审查

按 [references/plan-review.md](references/plan-review.md) 的七个维度审 change.md，**只有 P0 阻塞**（P0 限客观可判项），P1 / P2 交起草方裁决。复审默认增量：先核销上一版条目，新 finding 必须能指认是本轮修订引入的；用户判 `waived` 的不再重报；3 轮后仍有 P0 → 停下交用户裁决。

## 代码审查

1. **读上下文**：change.md（§1 已定、§2 AC、§3 必读约束、§4 拆批）；implement.md（产物、取舍、自验）；`base_commit..HEAD` 中 `[<slug>]` 提交的 diff（跨批或序列合流核验时按合流基线覆盖整段变更区间，不局限于单张 change.md 局部视角）；相关代码（有 `.codegraph/` 先用）
2. **六个维度**：
   - **验收覆盖**：§2 每条 AC 逐条核对实现与证据；反向核对 diff 里映射不到任何 AC / TODO 的新增行为（镀金）→ P1
   - **逻辑正确**：异常、边界、竞态、资源泄漏、生命周期；按 [../eo-shared/change-hygiene.md](../eo-shared/change-hygiene.md) 核对同域对称路径（读写、同步/流式、主路/回退、多适配器）不变量闭环与「上游新输出 → 下游状态输入」组合边界
   - **架构合规**：分层、模块边界、依赖方向；多处触及同一规则、常量、协议或状态映射时是否收敛唯一事实源（禁各自维护子集）
   - **硬约束**：逐条对照上面的硬约束来源
   - **安全与性能**：注入、越权、敏感信息、明显瓶颈
   - **设计一致**（涉及 UI）：DESIGN.md token 之外的颜色、刻度外的魔法数、页面绕过组件层 → P1
   - 注释里的流程溯源标注 → P2，不阻塞
3. **写 review.md**：按 [references/review-template.md](references/review-template.md) 覆盖重写（≤80 行）。复核轮只读 implement.md「修复回执」节：fixed 复验 → verified 或回 open；用户当场裁决不修的标 `waived`
4. **状态**（单独调用时；loop 期间归总控）：开审时置 `verifying`；有 open 的 P0 / P1 → `implementing`；通过 → §2 有人工项置 `awaiting-human`，否则保持 `verifying`

## 速报（两种模式共用）

```
结论：通过 / 不通过（P0 x）/ 有保留通过（P1 x）［基线 <short-sha>］
P0：1. <一句话> — <change.md §X 或 file:line>
P1：2. <一句话> — <位置>
下一步：<方案审查：通过 → /eo-implement，需修订 → /eo-change 处置后复审｜代码审查：implementation → /eo-fix 循环内修复，requirement → /eo-change，通过 → /eo-archive>
📋 <代码审查通过且有 acceptance.md：可以人工验收了（说「带我验收」）；否则省略>
（详细报告见 <报告路径>）
```

## 关键约束

- **不直接改交付物**：只产报告
- **定位精确**：方案审查给到 change.md 节号，代码审查给到 `file:line`；每条 P0 / P1 附可执行的修复建议，给不出的不报
- **不确定就降级**：拿不准 P0 报 P1，拿不准 P1 报 P2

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

**首轮默认对象有罪**——在**真实调用方与当前阶段合理故障模型**内试图推翻它：构造让 AC 失效的输入、让 TODO 卡死的依赖、不成立的前提、实现的反例与边界组合。「没发现问题」不是结论，「试图推翻但失败」才是；首轮报告要列出试过的攻击面，列不出视为没审。复审轮默认增量核销，禁止为证明审过而继续全局扩面或新写极端对抗探针。

## 严重度

先分清**根因**（`implementation` 实现 / `test-asset` 测试资产 / `requirement` 需求本身）和**级别**：

- **P0（唯一默认阻塞级别）**：安全越权、明文泄露、数据损毁、构建发布阻断，或让阻塞 AC 在合理故障模型下无法成立
- **P1（默认不阻塞，记入 `eo/backlog.md`）**：违反项目硬约束（即使当前 AC 仍能通过）、明确的跨端/生命周期/一致性风险，或可延后的瑕疵；仅在用户显式要求清 P1 时阻塞
- **P2**：不违反硬约束的可选优化、风格问题

**P0 负面清单（禁止标 P0，一律降为 P1 记账）**：人为篡改自有受信任后端契约字段（如手删正常响应字段构造半残 JSON）；脱离当前阶段合理故障模型的极端时序/并发对抗探针；不阻塞主流程的 UI 辅助展示字段缺失或 fallback 文本瑕疵；防御性代码洁癖或未在 §2 声明的额外兜底。

**硬约束来源**：AGENTS.md「红线」、命中的项目约束篇与它引用的通用篇（含 UI 组件分层）、change.md §1 已定决策、对外协议与安全边界；拿不准是不是硬约束先读对应篇目。例：页面绕过 `components/ui` 手写按钮样式记 P1，不因能用降为 P2。**不确定时一律降级**（拿不准 P0 报 P1，拿不准 P1 报 P2）；仅当涉及安全越权、明文泄露或数据损毁红线且无法排除时，才按高一级处理并写明依据。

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
3. **写 review.md 与增量收敛**：按 [references/review-template.md](references/review-template.md) 覆盖重写（≤80 行）：
   - **仅 P0 阻塞**：P1 默认归非阻塞观察（去向标「记入 eo/backlog.md」），不打回 `implementing`（除非用户显式要求清 P1）；用户判 `waived` 的不再重报
   - **第 2 轮起默认增量核销**：只读上一版 open P0 与 implement.md「修复回执」节，先核销上一轮条目（fixed 复验 → verified 或回 open）；**新 finding 必须能指认是本轮修复引入的回归**，禁止在复审轮继续全局扩大攻击面或新写对抗探针挖历史边缘问题
   - **轮次封顶**：复审达 2 轮（最多 3 轮）仍有 open P0 → 停止继续挖新项，交用户或总控裁决
4. **状态**（单独调用时；loop 期间归总控）：开审时置 `verifying`；有 open 的 P0（或用户显式要求清 P1 且有 open P1）→ `implementing`；通过或仅有 P1/P2（有保留通过）→ §2 有人工项置 `awaiting-human`，否则保持 `verifying`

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
- **不确定就降级**：拿不准 P0 报 P1，拿不准 P1 报 P2（仅安全越权 / 明文泄露 / 数据损毁红线不可降级）

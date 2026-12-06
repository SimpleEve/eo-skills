---
name: eo-implement
description: |
  按 change.md 的拆批落地代码，批末自验对应 AC，把产物、取舍与自验证据写进 implement.md。触发：实现 / 写代码 / implement / /eo-implement。
  NOT FOR: bug 与反馈修复（口喷 bug 与 test / review / 验收打回一律走 /eo-fix）；变更起草（走 /eo-change）。
---

# eo-implement — 代码实现

按 change.md 实施。按 Batch 执行，**批末停下验证**：自验该批对应的 AC、勾选、汇报，再决定是否继续。测试是普通工程实践：需要就写，遵循项目既有约定。

## 前置

- 仓库根有 `eo/`；目标 `eo/changes/<change-id>/change.md` 存在
- `status` 为 confirmed 或 implementing。draft → 先回 /eo-change 确认；不存在 → 先 /eo-change
- 你在 change 目录里可写的文件：`change.md`（勾选、状态、brief）、`implement.md`、`acceptance.md`、`shots/`。**不碰** change-review.md / test.md / review.md（规则见 [../eo-shared/change-protocol.md](../eo-shared/change-protocol.md)）

## 工作流程

1. **读上下文**
   - change.md 全文（§1 已定、§2 AC、§3 必读约束与写入范围、§4 拆批、§5 风险）
   - §3 列出的约束篇目，以及 AGENTS.md「动手前先读」表里本次改动命中的篇目
   - 相关代码：有 `.codegraph/` 先用 codegraph，否则按目录收敛直读
   - 涉及 UI：DESIGN.md + AGENTS.md 表里 UI 那一行的约束（项目篇 + 通用篇），页面只组合已有组件，缺的组件先补

2. **首次启动登记**：frontmatter 写 `base_commit: <当前 HEAD>`（已有不动），`status: implementing`

3. **确认范围**：列出各 Batch 与 TODO 数，默认从第一个未完成批开始。同层并行批（2a / 2b）在本 skill 内串行执行；跨 worker 并行由 /eo-loop 派发

4. **批内实现**
   - 按依赖顺序写；每完成一个 TODO 立即在 change.md 勾选（勾选门 = 编译、lint、相关测试绿）
   - 测试随写：逻辑密集、边界多、会被反复改的地方落成测试文件，其余靠一次性执行证据
   - **注释零溯源**：change / TODO / AC / 审查编号不进注释，也不写「为什么这样是对的」的辩护；完整纪律见 `../eo-shared/constraints/comments.md`，项目自己的注释篇与它冲突时以项目篇为准
   - **变更卫生**（[../eo-shared/change-hygiene.md](../eo-shared/change-hygiene.md)）：多处触及同一规则、常量、协议或状态映射时先收敛唯一公共定义；改任一路径不变量时同步核对同域对称路径，不只改当前入口
   - change 没覆盖的细节：能从代码自答就自答；真正的决定问用户（按 [../eo-shared/questioning.md](../eo-shared/questioning.md)）；要改前序 change 已上线的对外契约或行为 → 按其 §5 每次必问替换还是兼容，结论补进 change.md §1
   - 发现 TODO / AC 写漏：告诉用户，确认后就地补进 change.md 再继续

5. **批末验证**
   - 自验该批对应的**自动 AC**：按 §2/§3 口径逐条执行（起环境按 [../eo-shared/ac-spec.md](../eo-shared/ac-spec.md)「起环境的纪律」：探测复用、按环境组合分组跑、回归按影响面），通过则勾选，命令 + 关键输出写进 implement.md「自验」节
   - UI 有变化：自验当下截图存 `shots/<批号>-<场景>.png`，在 implement.md 引用
   - 人工项不代勾，留给验收单
   - **提交前注释自检**：扫本批 diff 新增注释里的 `AC-\d`、`TODO-\d`、change slug，属于溯源标注的清掉
   - 提交：message 带 `[<slug>]` 前缀（推荐一次 change 一次 commit，分批时一批一 commit）
   - 跨批推进或本批是同层并行批的最后一批 → 复核「上游新输出 → 下游状态输入」组合边界与同构路径断言（change-hygiene.md）；并行层末加跑合流检查（granularity §6）
   - 更新 frontmatter `brief`（写法见 change-protocol §3）
   - 汇报：完成的 TODO / 勾掉的 AC（附一句证据）/ 没过的项，问「继续下一批 / 停」

6. **全部完成**
   - 按 [references/implement-template.md](references/implement-template.md) 定稿 implement.md：产物、关键取舍、自验证据（≤80 行，只写当前状态）
   - §2 有人工项 → 按 [../eo-shared/acceptance.md](../eo-shared/acceptance.md) 生成 `acceptance.md`；没挂闸门时 `status: awaiting-human`
   - 速报：

     ```
     ✅ 自验通过 <n>/<n>（<一句摘要>）
     🧾 产物与证据：<implement.md 路径>（入口：<URL / 命令，没有写「无」>）
     📋 人工验收单：<acceptance.md 路径>（<m> 条，现在验或归档前验都行；说「带我验收」逐项走）
     下一步：<挂了闸门 → /eo-test、/eo-review；没挂 → /eo-archive>
     ```

     没有人工项去掉 📋 行。不阻塞等表态；用户指出问题 → 转 /eo-fix

## 关键约束

- **不跳 TODO、不跳批末自验**；勾选即时，不攒批
- **不偏离 change**：方案问题上报用户；就地补 AC / TODO 只限意图不变的精化
- **只写自己的文件**：不改闸门报告；状态只写 confirmed → implementing、→ awaiting-human（无闸门时）
- **commit 前缀** `[<slug>]`：eo-archive 靠它归集提交区间
- **注释纪律**：一切流程溯源不进代码注释，存量过时注释顺手清理

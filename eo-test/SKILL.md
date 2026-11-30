---
name: eo-test
description: |
  按需独立测试闸门：风险信号命中或用户点名时，对已实现的 change 做测试审计、补缺与重验证，产 test.md。严禁修改业务代码。触发：找双新眼睛跑测试 / 独立验证 / 给这个 change 补测试 / /eo-test。
  NOT FOR: 与 change 无关的日常跑测试或补单测（直接做，不产报告）；默认主路的自验（归 eo-implement）。
---

# eo-test — 独立测试（按需闸门）

可选闸门，不是必经节点。价值 = **独立视角**：不是把 implement 跑过的再跑一遍，而是审计测试是否真的在验 AC，并补上 AC 没想到、代码却会遇到的输入。

## 职能边界

1. **禁止修改业务源码**：发现 bug 只记录，修复归 /eo-fix
2. **审计 + 补缺，不重写**：先审既有测试是否真实覆盖 AC（断言有没有被弱化、删除、硬编码特判），只为缺口写新测试
3. **只写 test.md 和测试文件**：不读 review.md（保持与代码审查互相独立），不碰 change.md 以外的报告（规则见 [../eo-shared/change-protocol.md](../eo-shared/change-protocol.md)）

## 前置

- 仓库根有 `eo/`；`eo/changes/<change-id>/change.md` 存在，代码已实现（status 为 implementing / verifying / awaiting-human）
- 调用依据二选一：frontmatter `gates` 含 `test` / 用户点名。都没有 → 告知默认主路不需要本闸门，确认仍要跑再继续
- 单独调用（没有总控）时由本 skill 把 `status` 置 `verifying`；loop 期间状态归总控

## 工作流程

1. **读约束**：按 AGENTS.md「动手前先读」表找到测试与环境相关的篇目（起停命令、单次代价通常在 `eo/handbook/deploy/`）
2. **盘点覆盖**：读 change.md §2 AC 与 §4 拆批；读 implement.md 的产物与自验；读 `base_commit..HEAD` 中 `[<slug>]` 提交的 diff；建立「AC → 已有证据」映射
3. **找缺口**：列出没有覆盖的验证点。**AC 决定验什么，代码决定拿什么验**——从 diff 的分支、默认值、空值与边界处理、类型转换里提取 AC 没写、已有测试也没碰、但代码实际会遇到的输入
4. **补缺**：只为缺口写测试，遵循项目既有目录与命名；逻辑密集、边界多、共享路径的落成永久测试文件，其余用一次性执行证据
5. **执行**：跑相关测试与必要回归，回归按影响面（[../eo-shared/ac-spec.md](../eo-shared/ac-spec.md)「起环境的纪律」），不默认全量；环境探测复用、用完不停
6. **失败分析**：测试自己写错 → 直接修正重跑；业务代码 bug → 停手，记入 test.md 建议走 /eo-fix 循环内修复
7. **写 test.md**（覆盖重写，≤80 行，公共格式见 change-protocol §4）：

   ```markdown
   # 测试报告 — #14 批量导出
   > 结论：通过 / 不通过（失败 x 项）｜ 基线 <short-sha> ｜ 更新 YYYY-MM-DD

   | ID | 级别 | 失败现象 | 位置 | 状态 |
   |---|---|---|---|---|
   | T-1 | P0 | <一句话> | <用例 / 文件> | open / fixed / verified |

   ## 补缺摘要
   <补了哪些测试；一次性证据（命令 + 关键输出）；AC → 证据映射里仍未覆盖的项>
   ```

   复核轮：只读 implement.md「修复回执」节，fixed 项复测 → verified 或回 open，再覆盖重写
8. **状态**（单独调用时）：有 open 阻塞项 → `implementing`；全部通过 → §2 有人工项置 `awaiting-human`，否则保持 `verifying` 等归档
9. **速报**：

   ```
   结论：通过 / 不通过（失败 x 项）［基线 <short-sha>］
   失败项：1. <一句话> — <用例 / 文件>
   未覆盖 AC：<AC-x（原因）>；全覆盖省略此行
   下一步：<失败 → /eo-fix 循环内修复后回本 skill 复验 / 通过 → /eo-archive>
   （详细报告见 <test.md 路径>）
   ```

## 关键约束

- **禁止跨权**：不改业务逻辑代码，不改 AC / TODO 文字（写漏写偏记进报告，建议回 /eo-implement 确认后补）
- **测试独立**：用例可独立运行，不依赖执行顺序
- **输入不只来自 AC**：跳过「读实现取输入」= 只验了 AC 想到的路径
- **注释纪律**：测试资产同样不写流程溯源注释

# change 目录协议（单一来源）

> 一个 change 一个目录 `eo/changes/<NN>-<slug>/`。命名与状态见 [conventions.md](conventions.md)。

## 1. 文件与写入方

| 文件 | 唯一写入方 | 上限 | 何时有 |
|---|---|---|---|
| `change.md` | 当前持有这个 change 的 skill：起草 eo-change、实施 eo-implement、loop 期间总控、归档 eo-archive | 60 行 | 总有 |
| `implement.md` | eo-implement；循环内修复时 eo-fix（同一个 impl worker） | 80 行 | 开始实施即有 |
| `change-review.md` | eo-review 方案审查模式 | 80 行 | 挂了方案审查 |
| `test.md` | eo-test | 80 行 | 挂了测试闸门 |
| `review.md` | eo-review 代码审查模式 | 80 行 | 挂了代码审查 |
| `acceptance.md` | eo-implement 生成；勾选权归用户 | 50 行 | §2 有人工项 |
| 附件（`shots/`、脚本、样本） | 产生它的 skill | — | 必须在 change.md 或某份报告里有链接 |

- **一个文件只有一个写入方**：并行运行的 test ∥ review 只写自己的报告，不碰 change.md；状态由总控按报告写。单独调用闸门时（没有总控）闸门自己写状态
- **只写当前状态**：报告覆盖重写为最新结论，不按轮次往下追加；历史交给 git。超上限说明在追加历史，压缩成当前状态，不拆文件
- **证据放哪**：自动项证据（命令 + 关键输出）写 test.md；没挂测试闸门时写 implement.md「自验」节；UI 变化截图存 `shots/<批号>-<场景>.png` 并在报告里引用；人工项走 acceptance.md（规范见 [acceptance.md](acceptance.md)）

## 2. 谁读什么（防上下文膨胀，也防审查串味）

| 角色 | 只读 | 不读 |
|---|---|---|
| 用户 / 总控巡检 | change.md，需要时点进报告 | 过程流水 |
| eo-implement 首轮 | change.md + 它指向的约束与设计 | — |
| eo-test ∥ eo-review 首轮 | change.md + implement.md | **test 不读 review.md，review 不读 test.md**（保持独立） |
| 循环内修复（eo-fix） | change.md + 报告里 open 的条目 | 已关闭条目的详情 |
| 闸门复核轮 | change.md + 自己的报告 + implement.md「修复回执」节 | 对方闸门的报告 |

## 3. frontmatter 的 brief

`brief`：≤3 句，给非技术读者，依次回答「做了什么 / 在哪能看到 / 怎么验收」。写不出就留 `brief: ~`，不凑字。

- 产出：eo-implement 每批自验后更新；eo-fix 循环内修复后顺带更新
- 校对：eo-archive 归档前核对与最终交付一致
- 引用：eo-loop 进度报告与观测台原样引用，不代写

`summary` 是 ≤50 字的一句话意图，INDEX 摘要列的来源；两者不互相改写。

## 4. 报告的公共格式

闸门报告（change-review / test / review）开头一行结论，接一张未决表：

```markdown
> 结论：通过 / 不通过（P0 x / P1 y）｜ 基线 <short-sha> ｜ 更新 YYYY-MM-DD

| ID | 级别 | 摘要 | 位置 | 状态 |
|---|---|---|---|---|
| R-1 | P0 | <一句话> | `file:line` | open / fixed / verified / waived |
```

- `fixed` 只能由修复方（implement.md「修复回执」节）声明，报告里的状态由闸门自己在复核时改：fixed 复验通过 → verified，没过 → 回 open
- `waived` = 用户当场裁决不修，附原话要点，不阻塞
- 仅 P0 与测试失败项默认阻塞；P1 默认非阻塞，在表后注明建议去向（本 change 内 / 某个后续 change / 记入 eo/backlog.md），除非用户显式要求清 P1
- 非阻塞观察写在表后，每条注明建议去向：本 change 内 / 某个后续 change / 记入 eo/backlog.md

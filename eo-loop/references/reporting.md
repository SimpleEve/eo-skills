# 进度报告与交付汇报

## 窗口报告

一切等待窗口化，单窗 ≤10 分钟。**窗口到期或到达观测点（节点边界），无论有没有进展**，向用户发一次，并追加到 `tmp/eo/loop/<slug>/journal.md`（可丢弃，不作信源）：

```
<「要你做的」块（../../eo-shared/reply-contract.md §1.2）：要裁决的事已用提问工具弹出时写一句「有 N 个问题在卡片里」，并列出 status 为 awaiting-human / blocked 的 change；没有就写「✅ 不需要你做什么」>

• <HH:MM> <本窗口事件标题>
<brief：原样引用当前 change 的 frontmatter brief，没写就明说「brief 未写」>

<实质摘要：按主题归组的要点，不是操作流水>

- 派发：<task / dispatch 凭据或 worker 标识>
- owner：<基底 + 模型>
- 当前规则：<本轮循环策略一句>

下一次固定进度报告约 <HH:MM +10min>。
```

- **进度是总控查出来的**，不是 worker 报上来的：窗口内主动读终端输出、change.md 勾选、报告增量、git log（手段见各基底文件「等待与观测」节）
- brief 只引用，不代写不改写；窗口中途 brief 没变时一句带过

## 收敛交付汇报

出口节点达成时发**完整交付汇报**，不得只有三行速报：

1. 回复契约四条（`../../eo-shared/reply-contract.md`）
2. 证据引用：implement.md 的入口与自验、test.md / review.md 结论、`shots/` 截图、acceptance.md——引用不重建，不转述 worker 速报
3. 出口是 archive 时，归档确认提问按 eo-archive 第一层口径与汇报同条发出

# implement.md 模板

写入 `eo/changes/<NN>-<slug>/implement.md`，**≤80 行**，只写当前状态（历史交给 git）。写入方：eo-implement；循环内修复时 eo-fix（同一个 impl worker）只改「修复回执」节和受影响的「自验」行。

```markdown
# 实现记录 — #14 批量导出

> 状态：完成 / 进行中（Batch 2）｜ 基线 <short-sha> ｜ 更新 YYYY-MM-DD

## 产物
| 模块 | 关键路径 | 说明 |
|---|---|---|
| 导出对话框 | `src/export/dialog.tsx` | 多选导出，文件名 `<项目名>-<日期>.zip` |

## 关键取舍
- <自己定下的小决定 + 理由>（不改外部契约、不推翻已定决策的才允许自决）
- 待用户裁决：<无 / 一句话 + 选项>

## 自验
| AC | 命令或操作 | 结果 |
|---|---|---|
| AC-1 | `pnpm test export` | ✅ 12 passed |
| AC-2 | 起 dev server，选 0 条点导出 | ✅ 提示出现，无文件（shots/1-empty.png） |

入口：<URL / 启动命令 / 无>

## 偏离 change
- <方案临时变更、遗漏依赖、技术障碍绕行；没有写「无」>

## 修复回执
<!-- 首轮为空。循环内修复时一行一个，fixed 由这里声明，verified 由原闸门在自己的报告里改 -->
| 条目 | 修复位置 | 根因与修法 | 同层验证 |
|---|---|---|---|
| R-1 | `src/export/zip.ts:42` | 空列表未短路 | `pnpm test export` ✅ |
```

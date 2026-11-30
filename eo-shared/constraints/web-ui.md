# Web UI：Token 与组件分层

**适用**：web 前端项目（含 Electron / Tauri 等用 web 技术栈的桌面端）。**何时读**：写页面、加组件、改样式前。

视觉数值只在项目根的 DESIGN.md 定义；代码按四层组织，页面只做组合。

## 四层

0. **Token**（`<tokens 文件，如 src/styles/tokens.css>`）：唯一定义颜色、字体、字号、圆角、阴影、间距。其他文件不得出现裸色值（`#hex`、`rgb()`）或非语义颜色类（如 `bg-blue-500`）
1. **原子与变体**（`<如 src/components/ui/>`）：Button、Input、Select、Badge、Dialog……差异用 `variant` / `size` / `tone` 表达，不复制组件。统一从一个入口导出
2. **复合与页面骨架**（`<如 src/components/patterns/>`）：PageHeader、Toolbar、DataTable、FormSection、EmptyState、ErrorState……统一从一个入口导出
3. **页面**（`<如 src/pages/>`）：只取数据、编排状态、组合第 1、2 层，不写样式

## 规则
- **第二次就抽**：同一个视觉形态在第二个地方出现，就提到第 1 或第 2 层，不在页面里复制——即使两处只差一点，差异做成变体
- 需要新样式：先给组件加变体，不在页面里覆盖组件样式
- 新组件或新变体先在组件预览页（`<如 /design-system>`）验证亮、暗两套主题，再用到页面
- 页面不得出现裸原生控件（`<button>`、`<input>`、`<select>`、`<textarea>`、`<table>`、`<dialog>`）、页面私有 css 文件、内联色值，不得绕过入口直接导入组件内部文件
- 新功能涉及的原子与变体缺失时，补组件排在页面之前（作为第一批）
- 发现现有实现不符合 DESIGN.md 或本篇：指出来，不将错就错

## 项目篇要补的参数
- 四层各自的实际目录、统一导出入口、组件预览页路径
- 技术栈特例：图标库、动效兜底、第三方组件怎么包一层
- 门禁脚本命令

## 门禁
- `<命令，如 node scripts/check-ui-boundaries.mjs>`：扫页面目录的裸原生控件、私有样式文件、内联色值、绕过入口的导入
- 没有脚本时：代码审查按上面「规则」逐条核对，违反记 P1

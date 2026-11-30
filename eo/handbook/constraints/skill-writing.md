# 写 skill：保持干净、守住预算

**何时读**：新增或修改任何 `eo-*/SKILL.md`、`references/`、`eo-shared/` 前。

## 规则
- SKILL.md 只写操作指令与运行时文件引用（`references/`、`../eo-shared/`，用相对路径）；不写设计稿引用、决策编号、调研出处、兼容说明——理由与出处留在本仓 `eo/decisions.md`、`eo/research/`、`eo/topics/`（来源：2026-07-08 用户纠正）
- 每加一条规则先指认消费它的是哪个 skill 的哪一步；指认不出 → 它属于全局 CLAUDE.md 或记忆，不进仓库（来源：2026-07-18 用户纠正）
- 口径只在 `eo-shared/` 写一处，skill 里引用不复制正文
- 预算：SKILL.md ≤120 行，`eo-shared/` 下的规范每篇 ≤80 行，通用约束库 `eo-shared/constraints/` 每篇按约束格式 ≤120 行；超了先压缩，再拆到 `references/`（来源：D9 前后的精简讨论）
- 通用约束库只收换到同类项目也成立的规则，准入与命名以 `eo-shared/constraints.md` §4 为准（来源：D11）
- skill 与 eo-shared 的文本改动、`eo/` 下文档维护，提交前缀都用 `doc:`
- 必须整套安装：各 skill 以 `../eo-shared/` 相对路径引用，单独拷贝会断链
- 不写「口径测试」（检查 SKILL.md 是否含某些措辞的测试）：它把措辞锁死，妨碍精简
- 用户可见的说明用人话：先说结论，不堆术语；表格适合对比，过程用编号步骤

## 门禁
- `wc -l eo-*/SKILL.md eo-shared/*.md eo-shared/constraints/*.md` 核对预算
- `grep -rn "eo-doc\|\.eo-project\|project_root\|eo-board\|eo-sync" eo-*/ eo-shared/` 应为 0（旧布局只允许出现在 eo-init/references/migrate.md 与 eo-shared/layout.md 的识别说明里；eo-desk/ 与 eo-shared/milestones.md 为只读兼容未迁移项目而保留）

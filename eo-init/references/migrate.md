# 旧布局迁移

触发：仓库根有 `.eo-project.json`，或有 `eo-doc/`，而没有 `eo/`。原则：**一条内容都不丢**——每样东西要么搬到新位置，要么列给用户确认后才删；派生数据（看板卡、同步游标）直接删。

## 1. 盘点（静默）

1. 读 `.eo-project.json`（同目录有 `.eo-project.local.json` 则顶层字段覆盖）：
   - `mode: local` → 项目管理侧在 `<repo>/.eo-project/`
   - `mode: vault` → 项目管理侧在 `project_root` 指的仓库外目录（相对路径按仓库根解析并解软链）
2. 列出项目管理侧、`eo-doc/`、`tasks/`、AGENTS.md / CLAUDE.md 里的内容，按下表归类，每类数出条数
3. **查并行现场**：`git worktree list` 与未合并分支里是否有人在改 `eo-doc/` 或项目管理侧。有 → 提醒用户：先让它们收口，或接受合并时手工解冲突

## 2. 对照表

| 旧位置 | 新位置 | 动作 |
|---|---|---|
| `.eo-project.json`、`.eo-project.local.json` | — | 读完删除 |
| `eo-doc/milestones.md`（有就以它为准）；否则管理侧 `roadmap.md` + `phases/*.md` | `eo/docs/milestones.md` | 前者原样搬；后者合成「终态 + 一个阶段一节」，保留验收画面与出口项，阶段内任务清单不搬 |
| 管理侧 `decisions/*.md` + INDEX | `eo/decisions.md` | 按日期压成 D 条（格式见 eo-record/references/decision-format.md）；已被取代的标「推翻」 |
| 管理侧 `lessons/*.md` + INDEX | `eo/handbook/constraints/<领域>.md` | 「规则」节改写成规则行，带来源日期；写不成规则的列给用户决定留不留；换到同类项目也成立的部分按 `../../eo-shared/constraints.md` §4 列给用户，确认后提炼进通用库，项目篇只留参数与实例 |
| 管理侧 `backlog/*.md`（`archive/` 除外） | `eo/backlog.md` | 一张卡一行：日期 + 标题 + 来源；`archive/` 丢弃 |
| 管理侧 `brainstorm/*.md` | `eo/topics/<slug>.md` | 原样搬，frontmatter 补 `status: settled` |
| 管理侧 `research/`、`design/`、`docs/` | `eo/research/`、`eo/docs/` | 搬；外部原始资料进 research，自有设计进 docs |
| 管理侧 `board/`（看板卡） | — | 删除（派生数据） |
| `eo-doc/changes/` | `eo/changes/` | `git mv` 原样搬；只有活跃 change 里提到的旧路径要改 |
| `eo-doc/agent-handbook/*.md` | `eo/handbook/constraints/` | `git mv`；`INDEX.md` 按新格式重写到 `eo/handbook/INDEX.md`；`directory.md` 并进 AGENTS.md「目录」段；`architecture.md` 并进 `eo/docs/README.md`；部署、服务器、运维类进 `eo/handbook/deploy/`；和通用库内容相同的（当年 init 复制的 comments / commit / worktree 等）改成在 INDEX「通用约束」节引用，列给用户确认后删项目副本 |
| `eo-doc/state/`、`eo-doc/dev/` | `eo/docs/modules/` | `git mv` |
| `eo-doc/research/` | `eo/research/` | `git mv` |
| `eo-doc/templates/` | 对应约束篇 | 内容并进去后删除 |
| `eo-doc/` 下其他目录（如 deploy/、tech-design/、content/） | 按它回答的问题归位 | How → `eo/handbook/deploy/`，What → `eo/docs/`，原始资料 → `eo/research/`；拿不准的列给用户 |
| `eo-doc/.sync-cursor`、`eo-doc/vault` 链接 | — | 删除 |
| `tasks/todo.md` | `eo/backlog.md` | 未完成项各一行；整份是一次性任务记录的 → `eo/research/` 或丢弃（问用户） |
| `tasks/lessons.md` | `eo/handbook/constraints/` | 同 lessons |
| `tasks/` 其他报告 | `eo/research/` | 搬 |
| AGENTS.md / CLAUDE.md | 按 agents-spec.md 改写 | 旧注入块删除，改写稿给用户确认 |
| `.gitignore` | — | 删 `.eo-project.local.json`、`eo-doc/vault` 行；确保有 `tmp/eo/` |

## 3. 确认

把盘点结果按对照表列成「旧 → 新（条数）」，加上需要用户判断的项（写不成规则的 lessons、归属拿不准的目录、整份 todo 的去向），按 `../../eo-shared/questioning.md` 一轮问完，用户确认后才动手。

## 4. 执行

1. 仓库内的搬运一律 `git mv`，保留历史
2. vault 里的内容复制进 `eo/` 后 `git add`；**vault 原目录不删**，收尾时告诉用户可以自行清理
3. 需要改写的（decisions、lessons、backlog、roadmap）按对照表生成新文件
4. 活跃 change（status 不是 archived）里的 `eo-doc/` 路径改成 `eo/`；`status: reviewed` / `done` 改成 `verifying`。已归档的 change 不动
5. AGENTS.md / CLAUDE.md 按确认过的改写稿替换
6. 删除旧文件与空目录

## 5. 校验与收尾

- `grep -rn "eo-doc/\|\.eo-project\|<project_root>"` 在 AGENTS.md、CLAUDE.md、`eo/handbook/`、`eo/docs/` 里为 0（已归档 change 不算）
- AGENTS.md ≤80 行，`eo/handbook/INDEX.md` ≤35 行，约束篇 ≤120 行；`eo/` 下相对链接无断链
- 输出：搬了什么（旧 → 新，条数）、删了什么、vault 原目录位置；问用户要不要提交（建议一个 commit：`doc: 迁移到 eo/ 目录布局`）

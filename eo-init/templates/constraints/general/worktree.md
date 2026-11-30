# Worktree：多现场并行

**何时读**：开 worktree 并行开发前；合并并行批之前。

## 规则
- 一个并行 worker 一个 worktree：分支管路线，worktree 管现场
- change 提交前缀 `[<slug>]` 是跨 worktree 归集与归档结算的唯一索引；slug 出生时查重（含 `git ls-tree origin/<默认分支> -- eo/changes/` 兜底）
- seq 允许撞号，合并后由更新 INDEX 的动作自愈（晚创建者让号）
- 同层并行批全部收口后，在合并结果上跑常规绿灯 + 该层 AC 复核，冲突派回引入冲突的批
- codegraph 索引按目录隔离，每个 worktree 各自 `codegraph init`；`.codegraph/` 不入库
- 待补：本项目 worktree 存放位置、环境端口错开方式

## 门禁
- 并行派发前机械校验同层各批文件集两两不相交

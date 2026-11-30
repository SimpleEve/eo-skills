# 合入排队（单一来源）

> 草稿：落地后成为 `eo-shared/merge-queue.md`，eo-loop 的 references/lines.md 和 granularity §6 引用它。

多条线合回 main 时用（线的定义见 eo-loop/references/lines.md）。一次只合一条。队列由上层主控管，main 只由上层主控快进。

## 1. 入队

线主控到出口（archive 已提交在线分支上）后回报「可合入」，内容：分支、head、合前检查结果、合后补跑项（worktree 里跑不了的检查，比如端口写死的 e2e，附命令）。上层主控按回报先后排队，用户可以改顺序。

## 2. 轮到时：线主控在自己的 worktree 里

1. `git merge main`，把最新 main 合进线分支。不 rebase：报告里引用的提交哈希要保持有效
2. 冲突当场解决，按类型处理：
   - 登记类文件（`eo/changes/INDEX.md`、milestones、backlog、注册表、名单）：两边的行都保留；change 编号重复按 conventions §1 让号
   - 生成物（编译产物、导出表、打包内容）：不选任何一边，从合并后的源头重新生成
   - 代码和活文档正文：读懂两边再合；解法会改变已合入那条线的行为 → 停下问用户
3. 跑常规绿灯（项目 handbook 定义的）。失败项在 main 当前 head 上再跑一次：也失败 = 基线失败，列出不拦；只在本线失败的要修完再报
4. 回报「合前检查过」和新 head

## 3. 上层主控合入

1. 核对线分支包含 main 当前 head、回报的 head 和分支一致
2. 在 main 工作区执行 `git merge --ff-only <分支>`。不能快进（main 又前进了）→ 退回第 2 节，不在 main 上手工解
3. 有合后补跑项 → 在 main 工作区按回报的命令补跑，只跑不改；跑完之前队列暂停
4. 在 lines.md 的合入记录里记一行；告诉还在跑的线「main 已前进到 <head>」。它们不用马上跟进，轮到时再合

## 4. main 变红

补跑或之后任何检查发现 main 红了：队列暂停。引入问题的那条线走 /eo-fix 修，修复作为它的下一次合入，排在队首。修不好 → 问用户要不要 revert 这次合入。

## 5. 不做

- 线主控不碰 main，也不碰别的线的 worktree
- 上层主控不解冲突、不改代码；冲突一律在线的 worktree 里解
- 不跨线 cherry-pick

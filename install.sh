#!/usr/bin/env sh

set -eu

usage() {
  cat <<'EOF'
用法:
  sh install.sh
  curl -fsSL https://raw.githubusercontent.com/SimpleEve/eo-skills/main/install.sh | sh

说明:
  把 eo-skills 仓库下所有 eo-* skill 软链到跨 agent 标准位 ~/.agents/skills，
  再在检测到的 agent skills 目录各建软链指向标准位:
  - ~/.claude/skills                (Claude Code)
  - ~/.codex/skills                 (Codex)
  - ~/.gemini/antigravity/skills    (Antigravity)
  与 skills CLI（npx skills add）落位同构；目标已有同名条目时跳过不覆盖。
  已删除的旧 skill 留下的悬空 eo-* 软链会被清理。
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "未知参数: $1（无 per-agent 旗标；未检测到的 agent 自动跳过）" >&2
      usage >&2
      exit 1
      ;;
  esac
  shift
done

script_dir=$(
  CDPATH= cd -- "$(dirname -- "$0")" 2>/dev/null && pwd || pwd
)

repo_url=${EO_SKILLS_REPO_URL:-https://github.com/SimpleEve/eo-skills.git}
cache_dir=${EO_SKILLS_REPO_DIR:-"$HOME/.eo-skills/repo"}

has_skill_dirs() {
  scan_dir=$1

  for skill_dir in "$scan_dir"/eo-*; do
    [ -d "$skill_dir" ] || continue
    return 0
  done

  return 1
}

resolve_skills_dir() {
  source_dir=$1

  if has_skill_dirs "$source_dir/skills"; then
    printf '%s\n' "$source_dir/skills"
    return 0
  fi

  if has_skill_dirs "$source_dir"; then
    printf '%s\n' "$source_dir"
    return 0
  fi

  return 1
}

ensure_cached_repo() {
  if ! command -v git >/dev/null 2>&1; then
    echo "远程安装需要 git：请先安装 git，或 clone 仓库后在仓库根目录运行 sh install.sh。" >&2
    exit 1
  fi

  if [ -d "$cache_dir/.git" ]; then
    if [ -n "$(git -C "$cache_dir" status --porcelain)" ]; then
      echo "缓存仓库有未提交改动，已停止更新: $cache_dir" >&2
      echo "请处理该目录，或设置 EO_SKILLS_REPO_DIR 指向新的缓存目录后重试。" >&2
      exit 1
    fi

    echo "更新 eo-skills 缓存仓库: $cache_dir"
    git -C "$cache_dir" fetch --depth=1 origin main
    git -C "$cache_dir" checkout -q -B main origin/main
  else
    mkdir -p "$(dirname -- "$cache_dir")"

    if [ -e "$cache_dir" ]; then
      echo "缓存路径已存在但不是 git 仓库: $cache_dir" >&2
      echo "请移走该路径，或设置 EO_SKILLS_REPO_DIR 指向新的缓存目录后重试。" >&2
      exit 1
    fi

    echo "克隆 eo-skills 到缓存仓库: $cache_dir"
    git clone --depth=1 "$repo_url" "$cache_dir"
  fi
}

if skills_dir=$(resolve_skills_dir "$script_dir"); then
  :
else
  ensure_cached_repo

  if ! skills_dir=$(resolve_skills_dir "$cache_dir"); then
    echo "未找到任何 eo-* skill 目录，请确认仓库结构正确: $cache_dir" >&2
    exit 1
  fi
fi

shared_dir="$HOME/.agents/skills"

# 清理目录下悬空的 eo-* 软链（指向已删除的旧 skill 或旧 CLI）
prune_dangling() {
  prune_dir=$1
  [ -d "$prune_dir" ] || return 0
  for link_path in "$prune_dir"/eo-*; do
    if [ -L "$link_path" ] && [ ! -e "$link_path" ]; then
      rm "$link_path"
      echo "清理悬空链接: $link_path"
    fi
  done
}

# 软链 $2 -> $1；目标已存在且有效则跳过，悬空软链则修复
link_one() {
  src=$1
  target=$2

  if [ -L "$target" ] && [ ! -e "$target" ]; then
    echo "修复悬空链接: $target"
    rm "$target"
  fi

  if [ -e "$target" ] || [ -L "$target" ]; then
    return 1
  fi

  ln -s "$src" "$target"
  return 0
}

link_into_shared() {
  found=0

  mkdir -p "$shared_dir"

  for skill_dir in "$skills_dir"/eo-*; do
    [ -d "$skill_dir" ] || continue
    skill_name=$(basename "$skill_dir")
    found=1

    if link_one "$skill_dir" "${shared_dir}/${skill_name}"; then
      echo "[shared] 已链接 ${skill_name} -> ${shared_dir}/${skill_name}"
    else
      echo "[shared] 跳过 ${skill_name}，目标已存在: ${shared_dir}/${skill_name}"
    fi
  done

  if [ "$found" -eq 0 ]; then
    echo "未找到任何 eo-* skill 目录，请确认仓库结构正确: $skills_dir" >&2
    exit 1
  fi
}

link_agent() {
  agent_dir=$1
  agent_name=$2

  # 只给已安装的 agent 建链（按其配置目录是否存在判断）
  if [ ! -d "$HOME/$agent_dir" ]; then
    echo "[$agent_name] 未检测到 $HOME/${agent_dir}，跳过"
    return 0
  fi

  agent_skills_dir="$HOME/$agent_dir/skills"
  mkdir -p "$agent_skills_dir"

  for skill_dir in "$skills_dir"/eo-*; do
    [ -d "$skill_dir" ] || continue
    skill_name=$(basename "$skill_dir")

    if link_one "${shared_dir}/${skill_name}" "${agent_skills_dir}/${skill_name}"; then
      echo "[$agent_name] 已链接 ${skill_name} -> ${agent_skills_dir}/${skill_name}"
    else
      echo "[$agent_name] 跳过 ${skill_name}，目标已存在: ${agent_skills_dir}/${skill_name}"
    fi
  done
}

link_into_shared
link_agent ".claude" "Claude"
link_agent ".codex" "Codex"
link_agent ".gemini/antigravity" "Antigravity"

prune_dangling "$shared_dir"
prune_dangling "$HOME/.claude/skills"
prune_dangling "$HOME/.codex/skills"
prune_dangling "$HOME/.gemini/antigravity/skills"
prune_dangling "${EO_BIN_DIR:-$HOME/.local/bin}"

echo "安装完成。在项目里运行 /eo-init 开始（旧布局的项目会自动迁移到 eo/）。"

---
name: promote
description: 将项目范围的 instincts promoted 到全局范围
command: true
---

# Promote Command

在 continuous-learning-v2 中将 instincts 从项目范围 promoted 到全局范围。

## Implementation

使用插件根路径运行 instinct CLI：

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/skills/continuous-learning-v2/scripts/instinct-cli.py" promote [instinct-id] [--force] [--dry-run]
```

或者如果未设置 `CLAUDE_PLUGIN_ROOT`（手动安装）：

```bash
python3 ~/.claude/skills/continuous-learning-v2/scripts/instinct-cli.py promote [instinct-id] [--force] [--dry-run]
```

## Usage

```bash
/promote                      # 自动检测 promotion 候选
/promote --dry-run            # 预览自动 promotion 候选
/promote --force              # 无需提示直接 promoted 所有符合条件的候选
/promote grep-before-edit     # 从当前项目 promoted 一个特定的 instinct
```

## What to Do

1. 检测当前项目
2. 如果提供了 `instinct-id`，仅 promoted 该 instinct（如果存在于当前项目中）
3. 否则，查找跨项目候选，满足：
   - 出现在至少 2 个项目中
   - 达到置信度阈值
4. 将 promoted 的 instincts 写入 `~/.claude/homunculus/instincts/personal/`，设置 `scope: global`

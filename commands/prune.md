---
name: prune
description: 删除超过 30 天且从未被 promoted 的 pending instincts
command: true
---

# Prune Pending Instincts

删除已过期但从未审查或 promoted 的自动生成的 pending instincts。

## Implementation

使用插件根路径运行 instinct CLI：

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/skills/continuous-learning-v2/scripts/instinct-cli.py" prune
```

或者如果未设置 `CLAUDE_PLUGIN_ROOT`（手动安装）：

```bash
python3 ~/.claude/skills/continuous-learning-v2/scripts/instinct-cli.py prune
```

## Usage

```
/prune                    # 删除超过 30 天的 instincts
/prune --max-age 60      # 自定义时间阈值（天）
/prune --dry-run         # 预览但不删除
```

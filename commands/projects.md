---
name: projects
description: 列出已知项目及其 instinct 统计信息
command: true
---

# Projects Command

列出 continuous-learning-v2 的项目注册表条目和每个项目的 instinct/observation 计数。

## Implementation

使用插件根路径运行 instinct CLI：

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/skills/continuous-learning-v2/scripts/instinct-cli.py" projects
```

或者如果未设置 `CLAUDE_PLUGIN_ROOT`（手动安装）：

```bash
python3 ~/.claude/skills/continuous-learning-v2/scripts/instinct-cli.py projects
```

## Usage

```bash
/projects
```

## What to Do

1. 读取 `~/.claude/homunculus/projects.json`
2. 为每个项目显示：
   - 项目名称、id、root、remote
   - 个人和继承的 instinct 计数
   - Observation 事件计数
   - 最后可见时间戳
3. 同时显示全局 instinct 总计

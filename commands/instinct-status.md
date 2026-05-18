---
name: instinct-status
description: 显示已学习的 instinct（项目 + 全局）及其置信度
command: true
---

# Instinct Status Command

显示当前项目的已学习 instinct 以及全局 instinct，按 domain 分组。

## Implementation

使用插件根路径运行 instinct CLI：

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/skills/continuous-learning-v2/scripts/instinct-cli.py" status
```

或者如果未设置 `CLAUDE_PLUGIN_ROOT`（手动安装），使用：

```bash
python3 ~/.claude/skills/continuous-learning-v2/scripts/instinct-cli.py status
```

## Usage

```
/instinct-status
```

## What to Do

1. 检测当前项目上下文（git remote/path hash）
2. 从 `~/.claude/homunculus/projects/<project-id>/instincts/` 读取项目 instinct
3. 从 `~/.claude/homunculus/instincts/` 读取全局 instinct
4. 应用优先级合并规则（当 ID 冲突时项目覆盖全局）
5. 按 domain 分组显示，附带置信度条和 observation 统计

## Output Format

```
============================================================
  INSTINCT STATUS - 12 total
============================================================

  Project: my-app (a1b2c3d4e5f6)
  Project instincts: 8
  Global instincts:  4

## PROJECT-SCOPED (my-app)
  ### WORKFLOW (3)
    ███████░░░  70%  grep-before-edit [project]
              trigger: when modifying code

## GLOBAL (apply to all projects)
  ### SECURITY (2)
    █████████░  85%  validate-user-input [global]
              trigger: when handling user input
```

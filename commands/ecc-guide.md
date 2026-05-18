---
description: 从实时仓库表面导航 ECC 当前的 agents、skills、commands、hooks、install profiles 和文档。
---

# /ecc-guide

使用此命令作为 Everything Claude Code 的对话式地图。它应帮助用户发现适合其任务的 ECC 表面，而无需转储整个 README 或过时的目录计数。

## 用法

```text
/ecc-guide
/ecc-guide setup
/ecc-guide skills
/ecc-guide commands
/ecc-guide hooks
/ecc-guide install
/ecc-guide find: <query>
/ecc-guide <feature-or-file-name>
```

## 操作规则

1. 在 checkout 可用时，回答问题前先读取当前仓库文件。
2. 优先使用当前文件系统/目录数据而非硬编码计数。
3. 保持第一个回答简短，然后提供具体的深入路径。
4. 将用户引导至规范文件，而不是复制长段落。
5. 不要发明不存在的 commands、skills、agents 或 install profiles。

## 检查什么

使用这些文件作为规范地图：

- `README.md` 用于安装路径、reset/uninstall 指导和高级定位
- `AGENTS.md` 用于贡献者和项目结构指导
- `agent.yaml` 用于导出的 agent 和 command 表面
- `commands/` 用于维护的斜杠命令 shims
- `skills/*/SKILL.md` 用于可复用的 skill 工作流
- `agents/*.md` 用于委托的 agent 角色
- `hooks/README.md` 和 `hooks/hooks.json` 用于 hook 行为
- `manifests/install-*.json` 用于选择性安装模块、组件和 profiles
- `scripts/ci/catalog.js --json` 用于在 ECC 内运行时的实时目录计数

## 响应模式

### 无参数

提供一个紧凑的菜单：

- setup 和 install
- 选择 skills
- command 兼容性 shims
- agents 和 delegation
- hooks 和 safety
- 排查 install 问题
- 查找特定功能

然后询问他们下一步想做什么。

### 主题查找

对于 `skills`、`commands`、`hooks`、`install` 或 `agents` 等主题：

1. 用 3-6 个要点总结当前表面。
2. 指向规范的目录/文件。
3. 建议一两个可以验证状态的命令。
4. 除非用户要求，否则避免详尽列表。

### 搜索模式

对于 `find: <query>`：

1. 使用 `rg` 搜索相关文件。
2. 按表面分组结果：skills、commands、agents、rules、docs、hooks。
3. 返回最强的匹配并附带文件路径。
4. 为每个匹配推荐下一步操作。

### 功能查找

对于特定功能名称：

1. 首先检查确切路径，如 `skills/<name>/SKILL.md`、`commands/<name>.md` 和 `agents/<name>.md`。
2. 如果确切查找失败，使用 `rg` 搜索。
3. 解释功能的作用、何时使用以及哪个文件是规范的。
4. 仅在能减少混淆时才提及相邻功能。

## 相关命令

- `/project-init` 用于目标项目的 stack-aware ECC onboarding
- `/harness-audit` 用于确定性的仓库就绪度评分
- `/skill-health` 用于 skill 质量检查
- `/skill-create` 用于从本地 git 历史中提取新 skill
- `/security-scan` 用于 Claude/OpenCode 配置安全审查

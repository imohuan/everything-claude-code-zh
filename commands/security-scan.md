---
description: 对 agent、hook、MCP、权限和 secret 表面运行 AgentShield。
agent: everything-claude-code:security-reviewer
subtask: true
---

# Security Scan Command

对当前项目或目标路径运行 AgentShield，然后将发现转化为优先修复计划。

## Usage

`/security-scan [path] [--format text|json|markdown|html] [--min-severity low|medium|high|critical] [--fix]`

- `path`（可选）：默认为当前项目。使用 `.claude/` 路径、repo 根目录或已检出的模板目录。
- `--format`：输出格式。CI 使用 `json`，交接使用 `markdown`，独立审查报告使用 `html`。
- `--min-severity`：过滤较低优先级的发现。
- `--fix`：仅应用 AgentShield 明确标记为安全且可自动修复的修复。

## Deterministic Engine

优先使用打包的扫描器：

```bash
npx ecc-agentshield scan --path "${TARGET_PATH:-.}" --format text
```

对于本地 AgentShield 开发，从 AgentShield 检出目录运行：

```bash
npm run scan -- --path "${TARGET_PATH:-.}" --format text
```

不要编造发现。使用 AgentShield 输出作为事实来源，并将扫描器事实与后续判断分开。

## Review Checklist

1. 首先识别活跃的运行时发现：
   - 硬编码的 secrets
   - 宽泛的权限
   - 可执行的 hooks
   - 具有 shell、文件系统、远程传输或未固定 `npx` 的 MCP 服务器
   - 处理不受信任内容且没有防御措施的 agent prompts
2. 分离较低置信度的清单：
   - 文档示例
   - 模板示例
   - 插件清单
   - 项目级可选设置
3. 对于每个 critical 或 high 发现，返回：
   - 文件路径
   - 严重性
   - 运行时置信度
   - 为什么重要
   - 确切的修复方案
   - 是否可以安全自动修复
4. 如果请求了 `--fix`，在应用修复之前说明计划的编辑。
5. 修复后重新运行扫描并报告前后分数。

## Output Contract

返回：

1. 安全等级和分数。
2. 按严重性和运行时置信度分类的计数。
3. 带有确切路径的 critical/high 发现。
4. 较低置信度的发现单独分组。
5. 修复顺序。
6. 运行的命令以及扫描是本地、CI 还是 npx 支持的。

## CI Pattern

在 GitHub Actions 中使用 AgentShield 作为强制门控：

```yaml
- uses: affaan-m/agentshield@v1
  with:
    path: "."
    min-severity: "medium"
    fail-on-findings: true
```

## Links

- Skill: `skills/security-scan/SKILL.md`
- Agent: `agents/security-reviewer.md`
- Scanner: <https://github.com/affaan-m/agentshield>

## Arguments

$ARGUMENTS:
- 可选目标路径
- 可选 AgentShield 标志

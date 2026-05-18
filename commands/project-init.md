---
description: 检测项目的技术栈并使用仓库的安装清单和栈映射生成 dry-run ECC 入门计划。
---

# /project-init

为当前项目创建安全、可审查的 ECC 入门计划。此命令应以 dry-run 模式启动，仅在用户明确批准后才写入文件。

## Usage

```text
/project-init
/project-init --dry-run
/project-init --target claude
/project-init --target cursor
/project-init --skills continuous-learning-v2,security-review
/project-init --config ecc-install.json
```

## Safety Rules

1. 默认为 dry-run。在用户批准具体计划之前，不要修改 `CLAUDE.md`、设置文件、规则、技能或安装状态。
2. 保留现有项目指南。如果 `CLAUDE.md`、`.claude/settings.local.json`、`.cursor/`、`.codex/`、`.gemini/`、`.opencode/`、`.codebuddy/`、`.joycode/` 或 `.qwen/` 已存在，检查它并提出合并/追加计划，而不是覆盖。
3. 使用 ECC 的安装器和清单工具。不要手动复制文件或克隆任意远程仓库作为安装捷径。
4. 保持权限最小化。任何生成的设置都应匹配检测到的构建/测试/lint 工具，并避免广泛的 shell 访问。
5. 在应用任何更改之前，准确报告将要更改的内容。

## Detection Inputs

从当前项目根目录读取并检测技术栈信号：

- 包管理器文件：`package.json`、`package-lock.json`、`pnpm-lock.yaml`、`yarn.lock`、`bun.lockb`
- 语言清单：`pyproject.toml`、`requirements.txt`、`go.mod`、`Cargo.toml`、`pom.xml`、`build.gradle`、`build.gradle.kts`
- 框架文件：`next.config.*`、`vite.config.*`、`tailwind.config.*`、`Dockerfile`、`docker-compose.yml`
- ECC 配置：`ecc-install.json`
- 可选栈映射：ECC 仓库中的 `config/project-stack-mappings.json`

当 ECC 检出可用时，使用 `config/project-stack-mappings.json` 作为栈到规则/技能的参考。如果文件不可用，则回退到已安装的 ECC 清单和用户显式选择。

## Planning Flow

1. 确定目标 harness。默认为 `claude`，除非用户请求 `cursor`、`codex`、`gemini`、`opencode`、`codebuddy`、`joycode` 或 `qwen`。
2. 从项目文件检测技术栈并显示每个匹配的证据。
3. 解析最小有用的 ECC 计划：
   - 项目有 `ecc-install.json`：`node scripts/install-plan.js --config ecc-install.json --json`
   - 用户指定了 profile：`node scripts/install-plan.js --profile <profile> --target <target> --json`
   - 用户指定了 skills：`node scripts/install-plan.js --skills <skill-ids> --target <target> --json`
   - 仅检测到语言栈：使用带有那些语言名称的旧版语言安装 dry-run
4. 在写入之前运行 dry-run apply 命令：

```bash
node scripts/install-apply.js --target <target> --dry-run --json <language-or-profile-args>
```

5. 总结检测到的栈、选择的模块/组件/技能、目标路径、跳过的不支持模块以及将被更改的文件。
6. 在应用非 dry-run 命令之前请求批准。

## Output Contract

返回：

1. 检测到的栈证据
2. 提议的目标 harness
3. 使用的确切 dry-run 命令
4. 批准后运行的确切 apply 命令
5. 将被创建或更改的文件/目录
6. 关于现有文件、广泛权限、缺失脚本或不支持目标的警告

## CLAUDE.md Guidance

如果用户需要 `CLAUDE.md` 起始模板，请将其与安装器计划分开生成并保持最小化：

- 构建命令（如果检测到）
- 测试命令（如果检测到）
- lint/typecheck 命令（如果检测到）
- 开发服务器命令（如果检测到）
- 来自现有包脚本或清单的仓库特定说明

在未显示 diff 并获得批准之前，永远不要替换现有的 `CLAUDE.md`。

## Related

- `config/project-stack-mappings.json` 用于栈到表面的提示
- `scripts/install-plan.js` 用于确定性计划解析
- `scripts/install-apply.js` 用于 dry-run 和 apply 操作
- `/ecc-guide` 用于安装前的交互式功能发现

---
description: 配置你偏好的 package manager（npm/pnpm/yarn/bun）
disable-model-invocation: true
---

# Package Manager Setup

为项目或全局配置你偏好的 package manager。

## Usage

```bash
# 检测当前 package manager
node scripts/setup-package-manager.js --detect

# 设置全局偏好
node scripts/setup-package-manager.js --global pnpm

# 设置项目偏好
node scripts/setup-package-manager.js --project bun

# 列出可用的 package managers
node scripts/setup-package-manager.js --list
```

## Detection Priority

在确定使用哪个 package manager 时，按以下顺序检查：

1. **环境变量**：`CLAUDE_PACKAGE_MANAGER`
2. **项目配置**：`.claude/package-manager.json`
3. **package.json**：`packageManager` 字段
4. **Lock 文件**：存在 package-lock.json、yarn.lock、pnpm-lock.yaml 或 bun.lockb
5. **全局配置**：`~/.claude/package-manager.json`
6. **回退**：第一个可用的 package manager（pnpm > bun > yarn > npm）

## Configuration Files

### Global Configuration
```json
// ~/.claude/package-manager.json
{
  "packageManager": "pnpm"
}
```

### Project Configuration
```json
// .claude/package-manager.json
{
  "packageManager": "bun"
}
```

### package.json
```json
{
  "packageManager": "pnpm@8.6.0"
}
```

## Environment Variable

设置 `CLAUDE_PACKAGE_MANAGER` 以覆盖所有其他检测方法：

```bash
# Windows (PowerShell)
$env:CLAUDE_PACKAGE_MANAGER = "pnpm"

# macOS/Linux
export CLAUDE_PACKAGE_MANAGER=pnpm
```

## Run the Detection

要查看当前 package manager 检测结果，运行：

```bash
node scripts/setup-package-manager.js --detect
```

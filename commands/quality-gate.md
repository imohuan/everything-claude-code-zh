---
description: 运行 ECC quality pipeline 以针对文件或项目范围并报告修复步骤。
---

# Quality Gate Command

按需针对文件或项目范围运行 ECC quality pipeline。

## Usage

`/quality-gate [path|.] [--fix] [--strict]`

- 默认目标：当前目录（`.`）
- `--fix`：允许在配置时自动格式化/修复
- `--strict`：在支持的情况下对警告失败

## Pipeline

1. 检测目标的语言/工具链。
2. 运行 formatter 检查。
3. 在可用时运行 lint/type 检查。
4. 生成简洁的修复列表。

## Notes

此命令镜像 hook 行为，但由 operator 调用。

## Arguments

$ARGUMENTS:
- `[path|.]` 可选目标路径
- `--fix` 可选
- `--strict` 可选

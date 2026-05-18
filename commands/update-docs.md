---
description: 从脚本、schema、路由和导出等 source-of-truth 文件同步文档。
---

# Update Documentation

从 source-of-truth 文件生成文档，与代码库保持同步。

## Step 1: Identify Sources of Truth

| Source | Generates |
|--------|-----------|
| `package.json` scripts | 可用命令参考 |
| `.env.example` | 环境变量文档 |
| `openapi.yaml` / route files | API 端点参考 |
| Source code exports | 公共 API 文档 |
| `Dockerfile` / `docker-compose.yml` | 基础设施设置文档 |

## Step 2: Generate Script Reference

1. 读取 `package.json`（或 `Makefile`、`Cargo.toml`、`pyproject.toml`）
2. 提取所有脚本/命令及其描述
3. 生成参考表：

```markdown
| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Production build with type checking |
| `npm test` | Run test suite with coverage |
```

## Step 3: Generate Environment Documentation

1. 读取 `.env.example`（或 `.env.template`、`.env.sample`）
2. 提取所有变量及其用途
3. 分类为必需 vs 可选
4. 记录预期格式和有效值

```markdown
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgres://user:pass@host:5432/db` |
| `LOG_LEVEL` | No | Logging verbosity (default: info) | `debug`, `info`, `warn`, `error` |
```

## Step 4: Update Contributing Guide

生成或更新 `docs/CONTRIBUTING.md`，包含：
- 开发环境设置（前置条件、安装步骤）
- 可用脚本及其用途
- 测试流程（如何运行、如何编写新测试）
- 代码风格强制（linter、formatter、pre-commit hooks）
- PR 提交清单

## Step 5: Update Runbook

生成或更新 `docs/RUNBOOK.md`，包含：
- 部署流程（逐步）
- 健康检查端点和监控
- 常见问题及其修复
- 回滚流程
- 告警和升级路径

## Step 6: Staleness Check

1. 查找 90 天以上未修改的文档文件
2. 与最近的源代码变更进行交叉引用
3. 标记可能过时的文档以供人工审查

## Step 7: Show Summary

```
Documentation Update
──────────────────────────────
Updated:  docs/CONTRIBUTING.md (scripts table)
Updated:  docs/ENV.md (3 new variables)
Flagged:  docs/DEPLOY.md (142 days stale)
Skipped:  docs/API.md (no changes detected)
──────────────────────────────
```

## Rules

- **Single source of truth**：始终从代码生成，绝不手动编辑生成的部分
- **Preserve manual sections**：仅更新生成的部分；保留手写内容
- **Mark generated content**：在生成的部分周围使用 `<!-- AUTO-GENERATED -->` 标记
- **Don't create docs unprompted**：仅在命令明确要求时才创建新文档文件

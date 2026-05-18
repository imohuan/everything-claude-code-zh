---
description: 安全地识别和删除无效代码，每次变更后进行验证。
---

# Refactor Clean

安全地识别和删除无效代码，每一步都进行测试验证。

## Step 1: Detect Dead Code

根据项目类型运行分析工具：

| Tool | What It Finds | Command |
|------|--------------|---------|
| knip | 未使用的导出、文件、依赖 | `npx knip` |
| depcheck | 未使用的 npm 依赖 | `npx depcheck` |
| ts-prune | 未使用的 TypeScript 导出 | `npx ts-prune` |
| vulture | 未使用的 Python 代码 | `vulture src/` |
| deadcode | 未使用的 Go 代码 | `deadcode ./...` |
| cargo-udeps | 未使用的 Rust 依赖 | `cargo +nightly udeps` |

如果没有可用的工具，使用 Grep 查找零导入的导出：
```
# 查找导出，然后检查它们是否在任何地方被导入
```

## Step 2: Categorize Findings

将发现分类到安全层级：

| Tier | Examples | Action |
|------|----------|--------|
| **SAFE** | 未使用的工具函数、测试助手、内部函数 | 放心删除 |
| **CAUTION** | 组件、API 路由、中间件 | 验证没有动态导入或外部消费者 |
| **DANGER** | 配置文件、入口点、类型定义 | 在触碰之前进行调查 |

## Step 3: Safe Deletion Loop

对于每个 SAFE 项目：

1. **运行完整测试套件** — 建立基线（全部绿色）
2. **删除无效代码** — 使用 Edit 工具进行精确删除
3. **重新运行测试套件** — 验证没有破坏任何东西
4. **如果测试失败** — 立即使用 `git checkout -- <file>` 回退并跳过此项
5. **如果测试通过** — 继续下一项

## Step 4: Handle CAUTION Items

在删除 CAUTION 项目之前：
- 搜索动态导入：`import()`、`require()`、`__import__`
- 搜索字符串引用：配置中的路由名、组件名
- 检查是否从公共包 API 导出
- 验证没有外部消费者（如果已发布，检查依赖者）

## Step 5: Consolidate Duplicates

删除无效代码后，查找：
- 近似重复的函数（>80% 相似）— 合并为一个
- 冗余的类型定义 — 整合
- 不增加价值的包装函数 — 内联它们
- 没有用途的重新导出 — 移除间接层

## Step 6: Summary

报告结果：

```
Dead Code Cleanup
──────────────────────────────
Deleted:   12 unused functions
           3 unused files
           5 unused dependencies
Skipped:   2 items (tests failed)
Saved:     ~450 lines removed
──────────────────────────────
All tests passing PASS:
```

## Rules

- **永远不要在运行测试之前删除**
- **一次一个删除** — 原子变更使回退变得容易
- **不确定时跳过** — 保留无效代码比破坏生产更好
- **清理时不要重构** — 分离关注点（先清理，后重构）

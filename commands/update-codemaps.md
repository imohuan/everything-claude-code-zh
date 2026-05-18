---
description: 扫描项目结构并生成 token-lean 架构 codemaps。
---

# Update Codemaps

分析代码库结构并生成 token-lean 架构文档。

## Step 1: Scan Project Structure

1. 识别项目类型（monorepo、单应用、库、microservice）
2. 查找所有源目录（src/、lib/、app/、packages/）
3. 映射入口点（main.ts、index.ts、app.py、main.go 等）

## Step 2: Generate Codemaps

在 `docs/CODEMAPS/`（或 `.reports/codemaps/`）中创建或更新 codemaps：

| File | Contents |
|------|----------|
| `architecture.md` | 高级系统图、服务边界、数据流 |
| `backend.md` | API 路由、middleware 链、service → repository 映射 |
| `frontend.md` | 页面树、组件层次结构、状态管理流 |
| `data.md` | 数据库表、关系、迁移历史 |
| `dependencies.md` | 外部服务、第三方集成、共享库 |

### Codemap Format

每个 codemap 应该是 token-lean 的——针对 AI 上下文消费进行优化：

```markdown
# Backend Architecture

## Routes
POST /api/users → UserController.create → UserService.create → UserRepo.insert
GET  /api/users/:id → UserController.get → UserService.findById → UserRepo.findById

## Key Files
src/services/user.ts (business logic, 120 lines)
src/repos/user.ts (database access, 80 lines)

## Dependencies
- PostgreSQL (primary data store)
- Redis (session cache, rate limiting)
- Stripe (payment processing)
```

## Step 3: Diff Detection

1. 如果存在之前的 codemaps，计算差异百分比
2. 如果变更 > 30%，显示差异并在覆盖前请求用户批准
3. 如果变更 <= 30%，就地更新

## Step 4: Add Metadata

为每个 codemap 添加新鲜度头部：

```markdown
<!-- Generated: 2026-02-11 | Files scanned: 142 | Token estimate: ~800 -->
```

## Step 5: Save Analysis Report

将摘要写入 `.reports/codemap-diff.txt`：
- 自上次扫描以来添加/删除/修改的文件
- 检测到的新依赖
- 架构变更（新路由、新服务等）
- 对 90 天以上未更新的文档的陈旧警告

## Tips

- 关注**高级结构**，而非实现细节
- 优先使用**文件路径和函数签名**，而非完整代码块
- 将每个 codemap 保持在 **1000 tokens** 以下以实现高效的上下文加载
- 使用 ASCII 图表示数据流，而非冗长的描述
- 在主要功能添加或重构会话后运行

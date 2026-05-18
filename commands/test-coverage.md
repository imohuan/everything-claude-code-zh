---
description: 分析覆盖率、识别差距，并生成缺失的测试以达到目标阈值。
---

# Test Coverage

分析测试覆盖率，识别差距，并生成缺失的测试以达到 80%+ 覆盖率。

## Step 1: Detect Test Framework

| Indicator | Coverage Command |
|-----------|-----------------|
| `jest.config.*` or `package.json` jest | `npx jest --coverage --coverageReporters=json-summary` |
| `vitest.config.*` | `npx vitest run --coverage` |
| `pytest.ini` / `pyproject.toml` pytest | `pytest --cov=src --cov-report=json` |
| `Cargo.toml` | `cargo llvm-cov --json` |
| `pom.xml` with JaCoCo | `mvn test jacoco:report` |
| `go.mod` | `go test -coverprofile=coverage.out ./...` |

## Step 2: Analyze Coverage Report

1. 运行覆盖率命令
2. 解析输出（JSON 摘要或终端输出）
3. 列出**低于 80% 覆盖率**的文件，按最差优先排序
4. 对于每个覆盖不足的文件，识别：
   - 未测试的函数或方法
   - 缺失的分支覆盖（if/else、switch、错误路径）
   - 夸大分母的无效代码

## Step 3: Generate Missing Tests

对于每个覆盖不足的文件，按以下优先级生成测试：

1. **Happy path** — 使用有效输入的核心功能
2. **Error handling** — 无效输入、缺失数据、网络故障
3. **Edge cases** — 空数组、null/undefined、边界值（0、-1、MAX_INT）
4. **Branch coverage** — 每个 if/else、switch case、三元运算符

### Test Generation Rules

- 将测试放在源文件旁边：`foo.ts` → `foo.test.ts`（或项目约定）
- 使用项目中现有的测试模式（import 风格、断言库、mock 方法）
- Mock 外部依赖（数据库、API、文件系统）
- 每个测试应该独立——测试之间不共享可变状态
- 描述性地命名测试：`test_create_user_with_duplicate_email_returns_409`

## Step 4: Verify

1. 运行完整测试套件——所有测试必须通过
2. 重新运行覆盖率——验证改进
3. 如果仍低于 80%，对剩余差距重复 Step 3

## Step 5: Report

显示前后对比：

```
Coverage Report
──────────────────────────────
File                   Before  After
src/services/auth.ts   45%     88%
src/utils/validation.ts 32%    82%
──────────────────────────────
Overall:               67%     84%  PASS:
```

## Focus Areas

- 具有复杂分支的函数（高圈复杂度）
- 错误处理器和 catch 块
- 在整个代码库中使用的工具函数
- API 端点处理器（request → response 流）
- 边界情况：null、undefined、空字符串、空数组、零、负数

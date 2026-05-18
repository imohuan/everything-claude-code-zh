---
description: 运行 Flutter/Dart 测试，报告失败，并逐步修复测试问题。涵盖 unit、widget、golden 和 integration tests。
---

# Flutter 测试

此命令运行 Flutter 测试套件并报告结果。当出现失败时，它会诊断并逐步修复问题。

## 此命令的作用

1. **运行测试**：执行 `flutter test`（或限定为已更改的文件）
2. **解析失败**：按类型和原因识别失败的测试
3. **逐步修复**：尽可能一次修复一个失败
4. **验证**：每次修复后重新运行
5. **报告**：显示覆盖率摘要和剩余失败

## 何时使用

在以下情况使用 `/flutter-test`：
- 实现功能后验证没有破坏任何内容
- 运行 `/flutter-build` 后确保测试通过
- 检查新代码的测试覆盖
- 特定测试文件失败时
- 提交 PR 之前

## 运行的命令

```bash
# 运行所有测试
flutter test 2>&1

# 运行并生成覆盖率
flutter test --coverage 2>&1

# 运行特定测试文件
flutter test test/unit/domain/usecases/get_user_test.dart 2>&1

# 运行匹配名称模式的测试
flutter test --name "CartBloc" 2>&1

# 运行 integration tests（需要设备/模拟器）
flutter test integration_test/ 2>&1

# 在进行有意的视觉更改时更新 golden files
flutter test --update-goldens 2>&1
```

## 示例会话

````text
User: /flutter-test

Agent:
# Flutter Test Run

## Test Execution

```
$ flutter test
00:05 +42 -2: Some tests failed.

FAILED: test/unit/data/user_repository_test.dart
  UserRepository getById
    returns null when user not found
    Expected: null
    Actual: User(id: 'test-id', name: 'Test User')

FAILED: test/widget/cart_page_test.dart
  CartPage
    shows empty state when cart is empty
    Expected: exactly one widget with text 'Your cart is empty'
    Found: no widget with text 'Your cart is empty'
```

## Fix 1: Repository Test

File: test/unit/data/user_repository_test.dart
Failure: `getById` 在应该为缺失 ID 返回 null 时返回了 user

Root cause: 测试设置添加了 ID 为 'test-id' 的 user，但查询的是 'missing-id'。
Fix: 更新测试以查询 'missing-id' — 设置正确，查询有误。

```
$ flutter test test/unit/data/user_repository_test.dart
1 test passed.
```

## Fix 2: Widget Test

File: test/widget/cart_page_test.dart
Failure: 未找到 empty state text widget

Root cause: Empty state message 在 widget 中从 'Your cart is empty' 重命名为 'Cart is empty'。
Fix: 更新测试字符串以匹配当前 widget 文案。

```
$ flutter test test/widget/cart_page_test.dart
1 test passed.
```

## Final Run

```
$ flutter test --coverage
All 44 tests passed.
Coverage: 84.2% (target: 80%)
```

## Summary

| Metric | Value |
|--------|-------|
| Total tests | 44 |
| Passed | 44 |
| Failed | 0 |
| Coverage | 84.2% |

Test Status: PASS ✓
````

## 常见测试失败

| 失败 | 典型修复 |
|---------|-------------|
| `Expected: <X> Actual: <Y>` | 更新断言或修复实现 |
| `Widget not found` | 修复 finder 选择器或在 widget 重命名后更新测试 |
| `Golden file not found` | 运行 `flutter test --update-goldens` 生成 |
| `Golden mismatch` | 检查 diff；如果是有意更改则运行 `--update-goldens` |
| `MissingPluginException` | 在测试设置中 mock platform channel |
| `LateInitializationError` | 在 `setUp()` 中初始化 `late` 字段 |
| `pumpAndSettle timed out` | 替换为显式的 `pump(Duration)` 调用 |

## 相关命令

- `/flutter-build` — 运行测试前先修复构建错误
- `/flutter-review` — 测试通过后审查代码
- `tdd-workflow` skill — 测试驱动开发工作流

## 相关

- Agent: `agents/flutter-reviewer.md`
- Agent: `agents/dart-build-resolver.md`
- Skill: `skills/flutter-dart-code-review/`
- Rules: `rules/dart/testing.md`

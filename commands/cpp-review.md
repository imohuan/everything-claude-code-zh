---
description: 对 C++ 代码进行全面审查，包括内存安全、现代 C++ 惯用法、并发和安全。调用 cpp-reviewer agent。
---

# C++ 代码审查

此命令调用 **cpp-reviewer** agent 进行全面的 C++ 特定代码审查。

## 此命令的作用

1. **识别 C++ 变更**：通过 `git diff` 查找修改的 `.cpp`、`.hpp`、`.cc`、`.h` 文件
2. **运行静态分析**：执行 `clang-tidy` 和 `cppcheck`
3. **内存安全扫描**：检查原始 new/delete、buffer overflows、use-after-free
4. **并发审查**：分析线程安全、mutex 使用、data races
5. **现代 C++ 检查**：验证代码遵循 C++17/20 约定和最佳实践
6. **生成报告**：按严重程度分类问题

## 何时使用

在以下情况使用 `/cpp-review`：
- 编写或修改 C++ 代码后
- 提交 C++ 变更之前
- 审查包含 C++ 代码的 pull requests
- 上手新的 C++ 代码库
- 检查内存安全问题

## 审查类别

### CRITICAL（必须修复）
- 没有 RAII 的原始 `new`/`delete`
- Buffer overflows 和 use-after-free
- 没有同步的 data races
- 通过 `system()` 的 command injection
- 未初始化变量读取
- Null pointer dereferences

### HIGH（应该修复）
- Rule of Five 违规
- 缺少 `std::lock_guard` / `std::scoped_lock`
- 没有适当生命周期管理的 detached threads
- 使用 C-style casts 而非 `static_cast`/`dynamic_cast`
- 缺少 `const` 正确性

### MEDIUM（考虑）
- 不必要的复制（按值传递而非 `const&`）
- 已知大小的容器缺少 `reserve()`
- 在 headers 中使用 `using namespace std;`
- 重要返回值缺少 `[[nodiscard]]`
- 过于复杂的 template metaprogramming

## 运行的自动化检查

```bash
# 静态分析
clang-tidy --checks='*,-llvmlibc-*' src/*.cpp -- -std=c++17

# 额外分析
cppcheck --enable=all --suppress=missingIncludeSystem src/

# 带警告构建
cmake --build build -- -Wall -Wextra -Wpedantic
```

## 示例用法

```text
User: /cpp-review

Agent:
# C++ Code Review Report

## Files Reviewed
- src/handler/user.cpp (modified)
- src/service/auth.cpp (modified)

## Static Analysis Results
✓ clang-tidy: 2 warnings
✓ cppcheck: No issues

## Issues Found

[CRITICAL] Memory Leak
File: src/service/auth.cpp:45
Issue: Raw `new` without matching `delete`
```cpp
auto* session = new Session(userId);  // Memory leak!
cache[userId] = session;
```
Fix: Use `std::unique_ptr`
```cpp
auto session = std::make_unique<Session>(userId);
cache[userId] = std::move(session);
```

[HIGH] Missing const Reference
File: src/handler/user.cpp:28
Issue: Large object passed by value
```cpp
void processUser(User user) {  // Unnecessary copy
```
Fix: Pass by const reference
```cpp
void processUser(const User& user) {
```

## Summary
- CRITICAL: 1
- HIGH: 1
- MEDIUM: 0

Recommendation: FAIL: Block merge until CRITICAL issue is fixed
```

## 批准标准

| 状态 | 条件 |
|--------|-----------|
| PASS: Approve | 没有 CRITICAL 或 HIGH 问题 |
| WARNING: Warning | 只有 MEDIUM 问题（谨慎合并） |
| FAIL: Block | 发现 CRITICAL 或 HIGH 问题 |

## 与其他命令的集成

- 先使用 `/cpp-test` 确保测试通过
- 如果出现构建错误，使用 `/cpp-build`
- 提交前使用 `/cpp-review`
- 对于非 C++ 特定的问题，使用 `/code-review`

## 相关

- Agent: `agents/cpp-reviewer.md`
- Skills: `skills/cpp-coding-standards/`, `skills/cpp-testing/`

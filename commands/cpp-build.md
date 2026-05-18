---
description: 逐步修复 C++ 构建错误、CMake 问题和链接器问题。调用 cpp-build-resolver agent 进行最小化、精准的修复。
---

# C++ 构建和修复

此命令调用 **cpp-build-resolver** agent 以最小化更改逐步修复 C++ 构建错误。

## 此命令的作用

1. **运行诊断**：执行 `cmake --build`、`clang-tidy`、`cppcheck`
2. **解析错误**：按文件分组并按严重程度排序
3. **逐步修复**：一次一个错误
4. **验证每个修复**：每次更改后重新运行构建
5. **报告摘要**：显示已修复和剩余的内容

## 何时使用

在以下情况使用 `/cpp-build`：
- `cmake --build build` 失败并报错
- 链接器错误（未定义引用、多重定义）
- 模板实例化失败
- Include/依赖问题
- 拉取破坏构建的更改后

## 运行的诊断命令

```bash
# CMake 配置
cmake -B build -S .

# 构建
cmake --build build 2>&1 | head -100

# 静态分析（如果可用）
clang-tidy src/*.cpp -- -std=c++17
cppcheck --enable=all src/
```

## 示例会话

```text
User: /cpp-build

Agent:
# C++ Build Resolution

## Initial Diagnostics

```bash
$ cmake --build build
src/service/user.cpp:25:15: error: use of undeclared identifier 'UserRepository'
src/handler/api.cpp:42:9: error: no matching function for call to 'process'
src/handler/api.cpp:58:1: error: non-void function does not return a value
```

Errors found: 3

## Fix 1: Undeclared Identifier

File: src/service/user.cpp:25
Error: use of undeclared identifier 'UserRepository'
Cause: Missing include

```cpp
// Added include
#include "repository/user_repository.hpp"
```

```bash
$ cmake --build build
# 2 errors remaining
```

## Fix 2: No Matching Function

File: src/handler/api.cpp:42
Error: no matching function for call to 'process'

```cpp
// Changed
process(params.get("count"));
// To
process(std::stoi(params.get("count")));
```

```bash
$ cmake --build build
# 1 error remaining
```

## Fix 3: Missing Return

File: src/handler/api.cpp:58
Error: non-void function does not return a value

```cpp
std::optional<User> getUser(const std::string& id) {
    if (id.empty()) {
        return std::nullopt;
    }
    auto user = findUser(id);
    // Added missing return
    return user;
}
```

```bash
$ cmake --build build
# Build successful!
```

## Final Verification

```bash
$ ctest --test-dir build --output-on-failure
Test project build
    1/5 Test #1: unit_tests ........   Passed    0.02 sec
    2/5 Test #2: integration_tests    Passed    0.15 sec
All tests passed.
```

## Summary

| Metric | Count |
|--------|-------|
| Build errors fixed | 3 |
| Linker errors fixed | 0 |
| Files modified | 2 |
| Remaining issues | 0 |

Build Status: PASS: SUCCESS
```

## 常见修复的错误

| 错误 | 典型修复 |
|-------|-------------|
| `undeclared identifier` | 添加 `#include` 或修复拼写错误 |
| `no matching function` | 修复参数类型或添加重载 |
| `undefined reference` | 链接库或添加实现 |
| `multiple definition` | 使用 `inline` 或移至 .cpp |
| `incomplete type` | 用 `#include` 替换前向声明 |
| `no member named X` | 修复成员名或 include |
| `cannot convert X to Y` | 添加适当的 cast |
| `CMake Error` | 修复 CMakeLists.txt 配置 |

## 修复策略

1. **先修复编译错误** — 代码必须能编译
2. **其次修复链接器错误** — 解决未定义引用
3. **然后修复警告** — 使用 `-Wall -Wextra` 修复
4. **一次一个修复** — 验证每个更改
5. **最小化更改** — 不要重构，只修复

## 停止条件

agent 将在以下情况下停止并报告：
- 同一错误在 3 次尝试后仍然存在
- 修复引入更多错误
- 需要架构变更
- 缺少外部依赖

## 相关命令

- `/cpp-test` - 构建成功后运行测试
- `/cpp-review` - 审查代码质量
- `verification-loop` skill - 完整验证循环

## 相关

- Agent: `agents/cpp-build-resolver.md`
- Skill: `skills/cpp-coding-standards/`

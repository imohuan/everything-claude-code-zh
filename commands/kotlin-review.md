---
description: 全面的 Kotlin 代码审查，涵盖惯用模式、null 安全、协程安全和安全性。调用 kotlin-reviewer agent。
---

# Kotlin Code Review

此命令调用 **kotlin-reviewer** agent 进行全面的 Kotlin 特定代码审查。

## What This Command Does

1. **识别 Kotlin 更改**：通过 `git diff` 查找修改的 `.kt` 和 `.kts` 文件
2. **运行构建和静态分析**：执行 `./gradlew build`、`detekt`、`ktlintCheck`
3. **Security Scan**：检查 SQL 注入、命令注入、硬编码密钥
4. **Null Safety Review**：分析 `!!` 使用、平台类型处理、不安全的转换
5. **Coroutine Review**：检查结构化并发、dispatcher 使用、取消
6. **Generate Report**：按严重程度分类问题

## When to Use

在以下情况使用 `/kotlin-review`：
- 编写或修改 Kotlin 代码后
- 提交 Kotlin 更改之前
- 审查包含 Kotlin 代码的 pull request
- 入门新的 Kotlin 代码库
- 学习惯用的 Kotlin 模式

## Review Categories

### CRITICAL (Must Fix)
- SQL/Command injection 漏洞
- 没有正当理由的强制解包 `!!`
- 平台类型 null 安全违规
- GlobalScope 使用（结构化并发违规）
- 硬编码凭据
- 不安全的反序列化

### HIGH (Should Fix)
- 可以使用不可变状态时的可变状态
- 协程上下文中的阻塞调用
- 长循环中缺少取消检查
- 密封类型上的非穷举 `when`
- 大型函数（>50 行）
- 深层嵌套（>4 层）

### MEDIUM (Consider)
- 非惯用的 Kotlin（Java 风格模式）
- 缺少尾随逗号
- Scope function 滥用或嵌套
- 大型集合链缺少 sequence
- 冗余的显式类型

## Automated Checks Run

```bash
# Build check
./gradlew build

# Static analysis
./gradlew detekt

# Formatting check
./gradlew ktlintCheck

# Tests
./gradlew test
```

## Example Usage

````text
User: /kotlin-review

Agent:
# Kotlin Code Review Report

## Files Reviewed
- src/main/kotlin/com/example/service/UserService.kt (modified)
- src/main/kotlin/com/example/routes/UserRoutes.kt (modified)

## Static Analysis Results
✓ Build: Successful
✓ detekt: No issues
WARNING: ktlint: 2 formatting warnings

## Issues Found

[CRITICAL] Force-Unwrap Null Safety
File: src/main/kotlin/com/example/service/UserService.kt:28
Issue: Using !! on nullable repository result
```kotlin
val user = repository.findById(id)!!  // NPE risk
```
Fix: Use safe call with error handling
```kotlin
val user = repository.findById(id)
    ?: throw UserNotFoundException("User $id not found")
```

[HIGH] GlobalScope Usage
File: src/main/kotlin/com/example/routes/UserRoutes.kt:45
Issue: Using GlobalScope breaks structured concurrency
```kotlin
GlobalScope.launch {
    notificationService.sendWelcome(user)
}
```
Fix: Use the call's coroutine scope
```kotlin
launch {
    notificationService.sendWelcome(user)
}
```

## Summary
- CRITICAL: 1
- HIGH: 1
- MEDIUM: 0

Recommendation: FAIL: Block merge until CRITICAL issue is fixed
````

## Approval Criteria

| Status | Condition |
|--------|-----------|
| PASS: Approve | 没有 CRITICAL 或 HIGH 问题 |
| WARNING: Warning | 只有 MEDIUM 问题（谨慎合并） |
| FAIL: Block | 发现 CRITICAL 或 HIGH 问题 |

## Integration with Other Commands

- 首先使用 `/kotlin-test` 确保测试通过
- 如果出现构建错误，使用 `/kotlin-build`
- 提交之前使用 `/kotlin-review`
- 对于非 Kotlin 特定的问题，使用 `/code-review`

## Related

- Agent: `agents/kotlin-reviewer.md`
- Skills: `skills/kotlin-patterns/`、`skills/kotlin-testing/`

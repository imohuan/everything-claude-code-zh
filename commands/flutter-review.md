---
description: 审查 Flutter/Dart 代码的惯用模式、widget 最佳实践、state management、性能、可访问性和安全。调用 flutter-reviewer agent。
---

# Flutter 代码审查

此命令调用 **flutter-reviewer** agent 审查 Flutter/Dart 代码变更。

## 此命令的作用

1. **收集上下文**：审查 `git diff --staged` 和 `git diff`
2. **检查项目**：检查 `pubspec.yaml`、`analysis_options.yaml`、state management 方案
3. **安全预扫描**：检查硬编码密钥和关键安全问题
4. **全面审查**：应用完整的审查清单
5. **报告发现**：输出按严重程度分组的问题及修复指导

## 前置条件

运行 `/flutter-review` 之前，确保：
1. **构建通过** — 先运行 `/flutter-build`；对损坏代码的审查是不完整的
2. **测试通过** — 运行 `/flutter-test` 确认没有回归
3. **无合并冲突** — 解决所有冲突，使 diff 仅反映有意更改
4. **`flutter analyze` 干净** — 在审查前修复 analyzer 警告

## 何时使用

在以下情况使用 `/flutter-review`：
- 提交包含 Flutter/Dart 变更的 PR 之前（构建和测试通过后）
- 实现新功能后及早发现问题
- 审查他人的 Flutter 代码时
- 审计 widget、state management 组件或 service class
- 生产发布之前

## 审查区域

| 区域 | 严重程度 |
|------|----------|
| 硬编码密钥、明文 HTTP | CRITICAL |
| 架构违规、state management 反模式 | CRITICAL |
| Widget rebuild 问题、资源泄漏 | HIGH |
| 缺少 `dispose()`、await 后的 `BuildContext` | HIGH |
| Dart null safety、缺少 error/loading 状态 | HIGH |
| Const 传播、widget 组合 | HIGH |
| 性能：`build()` 中的昂贵操作 | HIGH |
| 可访问性、semantic labels | MEDIUM |
| 缺少 state transitions 的测试 | HIGH |
| 硬编码字符串（l10n） | MEDIUM |
| Pub 依赖卫生 | LOW |

## 示例会话

````text
User: /flutter-review

Agent:
# Flutter Code Review

## Context

Changed files:
- lib/features/auth/presentation/login_page.dart
- lib/features/auth/data/auth_repository_impl.dart

State management: Riverpod (detected from pubspec.yaml)
Architecture: feature-first

## Security Pre-scan

✓ No hardcoded secrets detected
✓ No cleartext HTTP calls

## Review Findings

[HIGH] BuildContext used after async gap without mounted check
File: lib/features/auth/presentation/login_page.dart:67
Issue: `context.go('/home')` 在 `await auth.login(...)` 后调用，没有 `mounted` 检查。
Fix: 在 awaits 后的任何导航之前添加 `if (!context.mounted) return;`（Flutter 3.7+）。

[HIGH] AsyncValue error state not handled
File: lib/features/auth/presentation/login_page.dart:42
Issue: `ref.watch(authProvider)` 在 loading/data 上切换但没有 `error` 分支。
Fix: 在 switch 表达式或 `when()` 调用中添加 error 情况以显示用户可见的错误消息。

[MEDIUM] Hardcoded string not localized
File: lib/features/auth/presentation/login_page.dart:89
Issue: `Text('Login')` — 用户可见的字符串未使用本地化系统。
Fix: 使用项目的 l10n 访问器：`Text(context.l10n.loginButton)`。

## Review Summary

| Severity | Count | Status |
|----------|-------|--------|
| CRITICAL | 0     | pass   |
| HIGH     | 2     | block  |
| MEDIUM   | 1     | info   |
| LOW      | 0     | note   |

Verdict: BLOCK — HIGH issues must be fixed before merge.
````

## 批准标准

- **Approve**：没有 CRITICAL 或 HIGH 问题
- **Block**：任何 CRITICAL 或 HIGH 问题必须在合并前修复

## 相关命令

- `/flutter-build` — 先修复构建错误
- `/flutter-test` — 审查前运行测试
- `/code-review` — 通用代码审查（与语言无关）

## 相关

- Agent: `agents/flutter-reviewer.md`
- Skill: `skills/flutter-dart-code-review/`
- Rules: `rules/dart/`

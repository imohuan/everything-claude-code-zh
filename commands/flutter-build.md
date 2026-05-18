---
description: 逐步修复 Dart analyzer 错误和 Flutter 构建失败。调用 dart-build-resolver agent 进行最小化、精准的修复。
---

# Flutter 构建和修复

此命令调用 **dart-build-resolver** agent 以最小化更改逐步修复 Dart/Flutter 构建错误。

## 此命令的作用

1. **运行诊断**：执行 `flutter analyze`、`flutter pub get`
2. **解析错误**：按文件分组并按严重程度排序
3. **逐步修复**：一次一个错误
4. **验证每个修复**：每次更改后重新运行分析
5. **报告摘要**：显示已修复和剩余的内容

## 何时使用

在以下情况使用 `/flutter-build`：
- `flutter analyze` 报告错误
- `flutter build` 对任何平台失败
- `dart pub get` / `flutter pub get` 因版本冲突失败
- `build_runner` 生成代码失败
- 拉取破坏构建的更改后

## 运行的诊断命令

```bash
# 分析
flutter analyze 2>&1

# 依赖
flutter pub get 2>&1

# 代码生成（如果项目使用 build_runner）
dart run build_runner build --delete-conflicting-outputs 2>&1

# 平台构建
flutter build apk 2>&1
flutter build web 2>&1
```

## 示例会话

````text
User: /flutter-build

Agent:
# Flutter Build Resolution

## Initial Diagnostics

```
$ flutter analyze
Analyzing project...

  error • lib/features/user/data/user_repository_impl.dart:34:16 •
    A value of type 'String?' can't be assigned to a variable of type 'String'. •
    invalid_assignment

  error • lib/features/cart/presentation/cart_page.dart:58:5 •
    The method 'add' isn't defined for the type 'List<Item>'.
    Try correcting the name to the name of an existing method, or defining a method named 'add'. •
    undefined_method

2 errors found.
```

## Fix 1: Null Safety

File: lib/features/user/data/user_repository_impl.dart:34
Error: A value of type 'String?' can't be assigned to type 'String'

Changed:
```dart
final id = response.id;
```
To:
```dart
final id = response.id ?? '';
```

```
$ flutter analyze
1 error found.
```

## Fix 2: Immutable List

File: lib/features/cart/presentation/cart_page.dart:58
Error: The method 'add' isn't defined for the type 'List<Item>'
Cause: State holds an unmodifiable list; mutation goes through Cubit

Changed:
```dart
state.items.add(item);
```
To:
```dart
context.read<CartCubit>().addItem(item);
// Note: Cubit exposes named methods (addItem, removeItem);
// .add(event) is the BLoC event API — don't mix them.
```

```
$ flutter analyze
No issues found!
```

## Final Verification

```
$ flutter test
All tests passed.
```

## Summary

| Metric | Count |
|--------|-------|
| Analysis errors fixed | 2 |
| Files modified | 2 |
| Remaining issues | 0 |

Build Status: PASS ✓
````

## 常见修复的错误

| 错误 | 典型修复 |
|-------|-------------|
| `A value of type 'X?' can't be assigned to 'X'` | 添加 `?? default` 或 null guard |
| `The name 'X' isn't defined` | 添加 import 或修复拼写错误 |
| `Non-nullable instance field must be initialized` | 添加初始化器或 `late` |
| `Version solving failed` | 调整 pubspec.yaml 中的版本约束 |
| `Missing concrete implementation of 'X'` | 实现缺失的接口方法 |
| `build_runner: Part of X expected` | 删除过时的 `.g.dart` 并重新构建 |

## 修复策略

1. **先修复分析错误** — 代码必须无错误
2. **其次处理警告** — 修复可能导致运行时 bug 的警告
3. **然后处理 pub 冲突** — 修复依赖解析
4. **一次一个修复** — 验证每个更改
5. **最小化更改** — 不要重构，只修复

## 停止条件

agent 将在以下情况下停止并报告：
- 同一错误在 3 次尝试后仍然存在
- 修复引入更多错误
- 需要架构变更
- 包升级冲突需要用户决定

## 相关命令

- `/flutter-test` - 构建成功后运行测试
- `/flutter-review` - 审查代码质量
- `verification-loop` skill - 完整验证循环

## 相关

- Agent: `agents/dart-build-resolver.md`
- Skill: `skills/flutter-dart-code-review/`

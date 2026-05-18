---
description: 增量修复 Rust 构建错误、borrow checker 问题和依赖问题。调用 rust-build-resolver agent 进行最小化的精确修复。
---

# Rust Build and Fix

此命令调用 **rust-build-resolver** agent 以最小变更增量修复 Rust 构建错误。

## What This Command Does

1. **运行诊断**：执行 `cargo check`、`cargo clippy`、`cargo fmt --check`
2. **解析错误**：识别错误代码和受影响的文件
3. **增量修复**：一次一个错误
4. **验证每个修复**：每次变更后重新运行 `cargo check`
5. **报告摘要**：显示已修复和剩余的内容

## When to Use

在以下情况使用 `/rust-build`：
- `cargo build` 或 `cargo check` 失败并报错
- `cargo clippy` 报告警告
- Borrow checker 或生命周期错误阻止编译
- Cargo 依赖解析失败
- 拉取破坏构建的变更后

## Diagnostic Commands Run

```bash
# Primary build check
cargo check 2>&1

# Lints and suggestions
cargo clippy -- -D warnings 2>&1

# Formatting check
cargo fmt --check 2>&1

# Dependency issues
cargo tree --duplicates

# Security audit (if available)
if command -v cargo-audit >/dev/null; then cargo audit; else echo "cargo-audit not installed"; fi
```

## Example Session

````text
User: /rust-build

Agent:
# Rust Build Resolution

## Initial Diagnostics

```bash
$ cargo check
error[E0502]: cannot borrow `map` as mutable because it is also borrowed as immutable
  --> src/service/cache.rs:25:5
error[E0308]: mismatched types
  --> src/handler/api.rs:42:12
error[E0425]: cannot find value `db` in this scope
  --> src/handler/api.rs:58:9
```

Errors found: 3

## Fix 1: Borrow Checker Error

File: src/service/cache.rs:25
Error: E0502 — cannot borrow `map` as mutable because also borrowed as immutable
Cause: Immutable borrow still active during mutable insert

```rust
// Changed: restructured to end immutable borrow before mutable access
if !map.contains_key("key") {
    map.insert("key".into(), default);
}
```

```bash
$ cargo check
# 2 errors remaining
```

## Fix 2: Type Mismatch

File: src/handler/api.rs:42
Error: E0308 — mismatched types: expected `usize`, found `&str`

```rust
// Changed
let count = params.get("count");
// To
let count: usize = params.get("count")
    .and_then(|s| s.parse().ok())
    .unwrap_or(0);
```

```bash
$ cargo check
# 1 error remaining
```

## Fix 3: Unresolved Name

File: src/handler/api.rs:58
Error: E0425 — cannot find value `db` in this scope
Cause: Missing import

```rust
// Added
use crate::db;
```

```bash
$ cargo check
# Build successful!
```

## Final Verification

```bash
$ cargo clippy -- -D warnings
# No warnings

$ cargo test
running 6 tests
test service::cache::tests::test_insert ... ok
test service::cache::tests::test_get ... ok
test handler::api::tests::test_parse_count ... ok
test handler::api::tests::test_missing_count ... ok
test handler::api::tests::test_db_import ... ok
test handler::api::tests::test_response ... ok

test result: ok. 6 passed; 0 failed; 0 ignored
```

## Summary

| Metric | Count |
|--------|-------|
| Build errors fixed | 3 |
| Clippy warnings fixed | 0 |
| Files modified | 2 |
| Remaining issues | 0 |

Build Status: SUCCESS
````

## Common Errors Fixed

| Error | Typical Fix |
|-------|-------------|
| `cannot borrow as mutable` | 重构以先结束不可变借用；仅在合理时克隆 |
| `does not live long enough` | 使用拥有类型或添加生命周期注解 |
| `cannot move out of` | 重构以获取所有权；仅作为最后手段克隆 |
| `mismatched types` | 添加 `.into()`、`as` 或显式转换 |
| `trait X not implemented` | 添加 `#[derive(Trait)]` 或手动实现 |
| `unresolved import` | 添加到 Cargo.toml 或修复 `use` 路径 |
| `cannot find value` | 添加 import 或修复路径 |

## Fix Strategy

1. **先修复构建错误** - 代码必须能编译
2. **再修复 Clippy 警告** - 修复可疑结构
3. **然后格式化** - 符合 `cargo fmt`
4. **一次一个修复** - 验证每个变更
5. **最小变更** - 不要重构，只修复

## Stop Conditions

在以下情况下 agent 将停止并报告：
- 同一错误在 3 次尝试后仍然存在
- 修复引入了更多错误
- 需要架构变更
- Borrow checker 错误需要重新设计数据所有权

## Related Commands

- `/rust-test` - 构建成功后运行测试
- `/rust-review` - 审查代码质量
- `verification-loop` skill - 完整验证循环

## Related

- Agent: `agents/rust-build-resolver.md`
- Skill: `skills/rust-patterns/`

---
description: 全面的 Rust 代码审查，涵盖所有权、生命周期、错误处理、unsafe 用法和惯用模式。调用 rust-reviewer agent。
---

# Rust Code Review

此命令调用 **rust-reviewer** agent 进行全面的 Rust 特定代码审查。

## What This Command Does

1. **验证自动化检查**：运行 `cargo check`、`cargo clippy -- -D warnings`、`cargo fmt --check` 和 `cargo test`——如果任何一项失败则停止
2. **识别 Rust 变更**：通过 `git diff HEAD~1` 查找修改的 `.rs` 文件（PR 使用 `git diff main...HEAD`）
3. **运行安全审计**：如果可用则执行 `cargo audit`
4. **安全扫描**：检查 unsafe 用法、命令注入、硬编码的 secrets
5. **所有权审查**：分析不必要的克隆、生命周期问题、借用模式
6. **生成报告**：按严重性分类问题

## When to Use

在以下情况使用 `/rust-review`：
- 编写或修改 Rust 代码后
- 提交 Rust 变更之前
- 审查包含 Rust 代码的 pull requests
- 上手新的 Rust 代码库
- 学习惯用的 Rust 模式

## Review Categories

### CRITICAL (Must Fix)
- 生产代码路径中未检查的 `unwrap()`/`expect()`
- `unsafe` 没有 `// SAFETY:` 注释记录不变量
- 查询中通过字符串插值进行 SQL 注入
- 通过 `std::process::Command` 中未验证的输入进行命令注入
- 硬编码的凭证
- 通过原始指针 use-after-free

### HIGH (Should Fix)
- 为满足 borrow checker 而不必要的 `.clone()`
- 当 `&str` 或 `impl AsRef<str>` 足够时使用 `String` 参数
- 在 async 上下文中阻塞（`std::thread::sleep`、`std::fs`）
- 共享类型缺少 `Send`/`Sync` 边界
- 对业务关键型 enum 使用通配符 `_ =>` 匹配
- 大型函数（>50 行）

### MEDIUM (Consider)
- 热路径中不必要的分配
- 已知大小时缺少 `with_capacity`
- 没有正当理由抑制 clippy 警告
- 公共 API 缺少 `///` 文档
- 考虑在忽略值可能是 bug 的非 `must_use` 返回类型上使用 `#[must_use]`

## Automated Checks Run

```bash
# Build gate (must pass before review)
cargo check

# Lints and suggestions
cargo clippy -- -D warnings

# Formatting
cargo fmt --check

# Tests
cargo test

# Security audit (if available)
if command -v cargo-audit >/dev/null; then cargo audit; else echo "cargo-audit not installed"; fi
```

## Example Usage

````text
User: /rust-review

Agent:
# Rust Code Review Report

## Files Reviewed
- src/service/user.rs (modified)
- src/handler/api.rs (modified)

## Static Analysis Results
- Build: Successful
- Clippy: No warnings
- Formatting: Passed
- Tests: All passing

## Issues Found

[CRITICAL] Unchecked unwrap in Production Path
File: src/service/user.rs:28
Issue: Using `.unwrap()` on database query result
```rust
let user = db.find_by_id(id).unwrap();  // Panics on missing user
```
Fix: Propagate error with context
```rust
let user = db.find_by_id(id)
    .context("failed to fetch user")?;
```

[HIGH] Unnecessary Clone
File: src/handler/api.rs:45
Issue: Cloning String to satisfy borrow checker
```rust
let name = user.name.clone();
process(&user, &name);
```
Fix: Restructure to avoid clone
```rust
let result = process_name(&user.name);
use_user(&user, result);
```

## Summary
- CRITICAL: 1
- HIGH: 1
- MEDIUM: 0

Recommendation: Block merge until CRITICAL issue is fixed
````

## Approval Criteria

| Status | Condition |
|--------|-----------|
| Approve | 无 CRITICAL 或 HIGH 问题 |
| Warning | 仅 MEDIUM 问题（谨慎合并） |
| Block | 发现 CRITICAL 或 HIGH 问题 |

## Integration with Other Commands

- 先使用 `/rust-test` 确保测试通过
- 如果出现构建错误，使用 `/rust-build`
- 提交前使用 `/rust-review`
- 对于非 Rust 特定的问题，使用 `/code-review`

## Related

- Agent: `agents/rust-reviewer.md`
- Skills: `skills/rust-patterns/`, `skills/rust-testing/`

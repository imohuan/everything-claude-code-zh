---
description: 全面的 Python 代码审查，涵盖 PEP 8 合规、类型提示、安全和 Pythonic 惯用法。调用 python-reviewer agent。
---

# Python Code Review

此命令调用 **python-reviewer** agent 进行全面的 Python 特定代码审查。

## What This Command Does

1. **识别 Python 变更**：通过 `git diff` 查找修改的 `.py` 文件
2. **运行静态分析**：执行 `ruff`、`mypy`、`pylint`、`black --check`
3. **安全扫描**：检查 SQL 注入、命令注入、不安全的反序列化
4. **类型安全审查**：分析类型提示和 mypy 错误
5. **Pythonic 代码检查**：验证代码遵循 PEP 8 和 Python 最佳实践
6. **生成报告**：按严重性分类问题

## When to Use

在以下情况使用 `/python-review`：
- 编写或修改 Python 代码后
- 提交 Python 变更之前
- 审查包含 Python 代码的 pull requests
- 上手新的 Python 代码库
- 学习 Pythonic 模式和惯用法

## Review Categories

### CRITICAL (Must Fix)
- SQL/命令注入漏洞
- 不安全的 eval/exec 用法
- Pickle 不安全的反序列化
- 硬编码的凭证
- YAML 不安全的 load
- 隐藏错误的 bare except 子句

### HIGH (Should Fix)
- 公共函数缺少类型提示
- 可变默认参数
- 静默吞掉异常
- 不对资源使用上下文管理器
- C 风格循环而非推导式
- 使用 type() 而非 isinstance()
- 没有锁的竞态条件

### MEDIUM (Consider)
- PEP 8 格式违规
- 公共函数缺少文档字符串
- 使用 print 而非 logging
- 低效的字符串操作
- 没有命名常量的魔术数字
- 不使用 f-strings 进行格式化
- 不必要的列表创建

## Automated Checks Run

```bash
# Type checking
mypy .

# Linting and formatting
ruff check .
black --check .
isort --check-only .

# Security scanning
bandit -r .

# Dependency audit
pip-audit
safety check

# Testing
pytest --cov=app --cov-report=term-missing
```

## Example Usage

```text
User: /python-review

Agent:
# Python Code Review Report

## Files Reviewed
- app/routes/user.py (modified)
- app/services/auth.py (modified)

## Static Analysis Results
✓ ruff: No issues
✓ mypy: No errors
WARNING: black: 2 files need reformatting
✓ bandit: No security issues

## Issues Found

[CRITICAL] SQL Injection vulnerability
File: app/routes/user.py:42
Issue: User input directly interpolated into SQL query
```python
query = f"SELECT * FROM users WHERE id = {user_id}"  # Bad
```
Fix: Use parameterized query
```python
query = "SELECT * FROM users WHERE id = %s"  # Good
cursor.execute(query, (user_id,))
```

[HIGH] Mutable default argument
File: app/services/auth.py:18
Issue: Mutable default argument causes shared state
```python
def process_items(items=[]):  # Bad
    items.append("new")
    return items
```
Fix: Use None as default
```python
def process_items(items=None):  # Good
    if items is None:
        items = []
    items.append("new")
    return items
```

[MEDIUM] Missing type hints
File: app/services/auth.py:25
Issue: Public function without type annotations
```python
def get_user(user_id):  # Bad
    return db.find(user_id)
```
Fix: Add type hints
```python
def get_user(user_id: str) -> Optional[User]:  # Good
    return db.find(user_id)
```

[MEDIUM] Not using context manager
File: app/routes/user.py:55
Issue: File not closed on exception
```python
f = open("config.json")  # Bad
data = f.read()
f.close()
```
Fix: Use context manager
```python
with open("config.json") as f:  # Good
    data = f.read()
```

## Summary
- CRITICAL: 1
- HIGH: 1
- MEDIUM: 2

Recommendation: FAIL: Block merge until CRITICAL issue is fixed

## Formatting Required
Run: `black app/routes/user.py app/services/auth.py`
```

## Approval Criteria

| Status | Condition |
|--------|-----------|
| PASS: Approve | 无 CRITICAL 或 HIGH 问题 |
| WARNING: Warning | 仅 MEDIUM 问题（谨慎合并） |
| FAIL: Block | 发现 CRITICAL 或 HIGH 问题 |

## Integration with Other Commands

- 先使用 `tdd-workflow` skill 确保测试通过
- 对于非 Python 特定的问题，使用 `/code-review`
- 提交前使用 `/python-review`
- 如果静态分析工具失败，使用 `/build-fix`

## Framework-Specific Reviews

### Django Projects
审查者检查：
- N+1 查询问题（使用 `select_related` 和 `prefetch_related`）
- 模型变更缺少迁移
- 可使用 ORM 时使用原始 SQL
- 多步骤操作缺少 `transaction.atomic()`

### FastAPI Projects
审查者检查：
- CORS 错误配置
- 用于请求验证的 Pydantic 模型
- 响应模型正确性
- 正确的 async/await 用法
- 依赖注入模式

### Flask Projects
审查者检查：
- 上下文管理（app context、request context）
- 正确的错误处理
- Blueprint 组织
- 配置管理

## Related

- Agent: `agents/python-reviewer.md`
- Skills: `skills/python-patterns/`, `skills/python-testing/`

## Common Fixes

### Add Type Hints
```python
# Before
def calculate(x, y):
    return x + y

# After
from typing import Union

def calculate(x: Union[int, float], y: Union[int, float]) -> Union[int, float]:
    return x + y
```

### Use Context Managers
```python
# Before
f = open("file.txt")
data = f.read()
f.close()

# After
with open("file.txt") as f:
    data = f.read()
```

### Use List Comprehensions
```python
# Before
result = []
for item in items:
    if item.active:
        result.append(item.name)

# After
result = [item.name for item in items if item.active]
```

### Fix Mutable Defaults
```python
# Before
def append(value, items=[]):
    items.append(value)
    return items

# After
def append(value, items=None):
    if items is None:
        items = []
    items.append(value)
    return items
```

### Use f-strings (Python 3.6+)
```python
# Before
name = "Alice"
greeting = "Hello, " + name + "!"
greeting2 = "Hello, {}".format(name)

# After
greeting = f"Hello, {name}!"
```

### Fix String Concatenation in Loops
```python
# Before
result = ""
for item in items:
    result += str(item)

# After
result = "".join(str(item) for item in items)
```

## Python Version Compatibility

审查者会在代码使用较新 Python 版本特性时注明：

| Feature | Minimum Python |
|---------|----------------|
| Type hints | 3.5+ |
| f-strings | 3.6+ |
| Walrus operator (`:=`) | 3.8+ |
| Position-only parameters | 3.8+ |
| Match statements | 3.10+ |
| Type unions (`x | None`) | 3.10+ |

确保项目的 `pyproject.toml` 或 `setup.py` 指定了正确的最低 Python 版本。

---
description: 审查 FastAPI 应用程序的架构、async 正确性、dependency injection、Pydantic schemas、安全、性能和可测试性。
---

# FastAPI 审查

调用 `fastapi-reviewer` agent 进行专注的 FastAPI 审查。

## 用法

```text
/fastapi-review [file-or-directory]
```

## 审查区域

- App factory、router 边界、middleware 和 exception handlers。
- Pydantic request 和 response schema 分离。
- 用于 database sessions、auth、pagination 和 settings 的 dependency injection。
- Async database 和外部 HTTP 模式。
- CORS、auth、rate limits、logging 和 secret 处理。
- OpenAPI metadata 和 documented response models。
- Test client 设置和 dependency overrides。

## 预期输出

```text
[SEVERITY] Short issue title
File: path/to/file.py:42
Issue: What is wrong and why it matters.
Fix: Concrete change to make.
```

## 相关

- Agent: `fastapi-reviewer`
- Skill: `fastapi-patterns`
- Command: `/python-review`
- Skill: `security-scan`

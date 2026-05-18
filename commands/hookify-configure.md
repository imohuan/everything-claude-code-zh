---
description: 以交互方式启用或禁用 hookify 规则
---

以交互方式启用或禁用现有的 hookify 规则。

## 步骤

1. 查找所有 `.claude/hookify.*.local.md` 文件
2. 读取每个规则的当前状态
3. 展示列表及其当前的 enabled / disabled 状态
4. 询问要切换哪些规则
5. 更新所选规则文件中的 `enabled:` 字段
6. 确认更改

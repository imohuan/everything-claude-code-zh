---
name: agent-sort
description: Build an evidence-backed ECC install plan for a specific repo by sorting skills, commands, rules, hooks, and extras into DAILY vs LIBRARY buckets using parallel repo-aware review passes. Use when ECC should be trimmed to what a project actually needs instead of loading the full bundle.
---

# Agent Sort

当 repo 需要特定于项目的 ECC 表面而非默认完整安装时使用此技能。

目标不是猜测什么"感觉有用"。目标是用实际代码库的证据对 ECC 组件进行分类。

## 何时使用

- 项目只需要 ECC 的子集，完整安装太嘈杂
- repo 技术栈清晰，但没人想一个一个手动策划技能
- 团队想要由 grep 证据而非意见支持的可重复安装决策
- 你需要将始终加载的日常工表面与可搜索的库/参考表面分开
- repo 已漂移到错误的语言、规则或钩子集并需要清理

## 不可协商的规则

- 使用当前仓库作为真相来源，而非通用偏好
- 每个 DAILY 决策必须引用具体的 repo 证据
- LIBRARY 不意味着"删除"；它意味着"保持可访问而不默认加载"
- 不要安装当前 repo 无法使用的钩子、规则或脚本
- 优先 ECC 原生表面；不要引入第二个安装系统

## 输出

按顺序生成这些工件：

1. DAILY 清单
2. LIBRARY 清单
3. 安装计划
4. 验证报告
5. 如果项目想要，可选的 `skill-library` 路由器

## 分类模型

仅使用两个桶：

- `DAILY`
  - 应该为此 repo 的每个会话加载
  - 与 repo 的语言、框架、工作流或操作员表面强烈匹配
- `LIBRARY`
  - 有用但值得保留，但不值得默认加载
  - 应通过搜索、路由器技能或选择性手动使用保持可访问

## 证据来源

在进行任何分类之前使用 repo 本地证据：

- 文件扩展名
- 包管理器和锁定文件
- 框架配置
- CI 和钩子配置
- 构建/测试脚本
- 导入和依赖清单
- 明确描述技术栈的 repo 文档

有用的命令包括：

```bash
rg --files
rg -n "typescript|react|next|supabase|django|spring|flutter|swift"
cat package.json
cat pyproject.toml
cat Cargo.toml
cat pubspec.yaml
cat go.mod
```

## 并行审查通道

如果可以使用并行子 agent，将审查拆分为这些通道：

1. Agents
   - 分类 `agents/*`
2. Skills
   - 分类 `skills/*`
3. Commands
   - 分类 `commands/*`
4. Rules
   - 分类 `rules/*`
5. Hooks 和 scripts
   - 分类钩子表面、MCP 健康检查、助手脚本和 OS 兼容性
6. Extras
   - 分类上下文、示例、MCP 配置、模板和指导文档

如果子 agent 不可用，按顺序运行相同的通道。

## 核心工作流

### 1. 阅读 repo

在分类任何内容之前建立真实的技术栈：

- 使用的语言
- 使用的框架
- 主要包管理器
- 测试栈
- lint/格式栈
- 部署/运行时表面
- 已存在的操作员集成

### 2. 构建证据表

对于每个候选表面，记录：

- 组件路径
- 组件类型
- 提议的桶
- repo 证据
- 简短理由

使用此格式：

```text
skills/frontend-patterns | skill | DAILY | 84 .tsx files, next.config.ts present | core frontend stack
skills/django-patterns   | skill | LIBRARY | no .py files, no pyproject.toml       | not active in this repo
rules/typescript/*       | rules | DAILY | package.json + tsconfig.json            | active TS repo
rules/python/*           | rules | LIBRARY | zero Python source files             | keep accessible only
```

### 3. 决定 DAILY 与 LIBRARY

在以下情况提升到 `DAILY`：

- repo 清晰使用匹配的技术栈
- 组件足够通用以帮助每个会话
- repo 已经依赖相应的运行时或工作流

在以下情况降级到 `LIBRARY`：

- 组件偏离技术栈
- repo 以后可能需要它，但不是每天
- 它增加上下文开销而没有即时相关性

### 4. 构建安装计划

将分类转化为行动：

- DAILY 技能 -> 安装或保留在 `.claude/skills/` 中
- DAILY 命令 -> 仅在仍然有用时保留为显式垫片
- DAILY 规则 -> 仅安装匹配的语言集
- DAILY hooks/scripts -> 仅保留兼容的
- LIBRARY 表面 -> 通过搜索或 `skill-library` 保持可访问

如果 repo 已经使用选择性安装，更新该计划而不是创建另一个系统。

### 5. 创建可选库路由器

如果项目想要可搜索的库表面，创建：

- `.claude/skills/skill-library/SKILL.md`

该路由器应包含：

- DAILY 与 LIBRARY 的简短解释
- 分组的触发关键词
- 库参考所在的位置

不要在路由器内复制每个技能体。

### 6. 验证结果

应用计划后，验证：

- 每个 DAILY 文件存在于预期位置
- 没有留下过时的语言规则
- 没有安装不兼容的钩子
- 生成的安装实际匹配 repo 技术栈

返回紧凑报告，包括：

- DAILY 计数
- LIBRARY 计数
- 删除的过时表面
- 开放问题

## 手递

如果下一步是交互式安装或修复，手递给：

- `configure-ecc`

如果下一步是重叠清理或目录审查，手递给：

- `skill-stocktake`

如果下一步是更广泛的上下文修剪，手递给：

- `strategic-compact`

## 输出格式

按此顺序返回结果：

```text
STACK
- language/framework/runtime summary

DAILY
- always-loaded items with evidence

LIBRARY
- searchable/reference items with evidence

INSTALL PLAN
- what should be installed, removed, or routed

VERIFICATION
- checks run and remaining gaps
```

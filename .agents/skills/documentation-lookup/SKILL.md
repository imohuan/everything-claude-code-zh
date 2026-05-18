---
name: documentation-lookup
description: Use up-to-date library and framework docs via Context7 MCP instead of training data. Activates for setup questions, API references, code examples, or when the user names a framework (e.g. React, Next.js, Prisma).
---

# Documentation Lookup (Context7)

当用户询问库、框架或 API 时，通过 Context7 MCP（工具 `resolve-library-id` 和 `query-docs`）获取当前文档，而不是依赖训练数据。

## 核心概念

- **Context7**：MCP 服务器，提供实时文档；使用它而不是库和 API 的训练数据。
- **resolve-library-id**：从库名和查询返回 Context7 兼容的库 ID（例如 `/vercel/next.js`）。
- **query-docs**：获取给定库 ID 和问题的文档和代码片段。始终先调用 resolve-library-id 获取有效的库 ID。

## 何时使用

在以下情况激活：

- 询问设置或配置问题（例如"如何配置 Next.js 中间件？"）
- 请求依赖库的代码（"编写 Prisma 查询..."）
- 需要 API 或参考信息（"Supabase 认证方法有哪些？"）
- 提及特定框架或库（React、Vue、Svelte、Express、Tailwind、Prisma、Supabase 等）

当请求取决于库、框架或 API 的准确、最新行为时使用此技能。适用于配置了 Context7 MCP 的所有 harness（例如 Claude Code、Cursor、Codex）。

## 工作原理

### 步骤 1：解析库 ID

调用 **resolve-library-id** MCP 工具，参数：

- **libraryName**：从用户问题中获取的库或产品名称（例如 `Next.js`、`Prisma`、`Supabase`）。
- **query**：用户的完整问题。这提高了结果的相关性排名。

你必须获取 Context7 兼容的库 ID（格式 `/org/project` 或 `/org/project/version`）才能查询文档。不要在没有此步骤的有效库 ID 的情况下调用 query-docs。

### 步骤 2：选择最佳匹配

从解析结果中，使用以下条件选择一个结果：

- **名称匹配**：优先选择与用户询问的内容完全或最接近匹配的名称。
- **基准分数**：更高的分数表示更好的文档质量（100 为最高）。
- **来源声誉**：可用时优先选择高或中等声誉。
- **版本**：如果用户指定了版本（例如"React 19"、"Next.js 15"），优先选择列出的特定版本库 ID（例如 `/org/project/v1.2.0`）。

### 步骤 3：获取文档

调用 **query-docs** MCP 工具，参数：

- **libraryId**：步骤 2 中选择的 Context7 库 ID（例如 `/vercel/next.js`）。
- **query**：用户的具体问题或任务。要具体以获得相关片段。

限制：每个问题调用 query-docs（或 resolve-library-id）不超过 3 次。如果 3 次调用后答案不清楚，说明不确定性并使用你拥有的最佳信息，而不是猜测。

### 步骤 4：使用文档

- 使用获取的当前信息回答用户的问题。
- 在有帮助时包含文档中的相关代码示例。
- 在重要时引用库或版本（例如"在 Next.js 15 中..."）。

## 示例

### 示例：Next.js 中间件

1. 调用 **resolve-library-id**，参数 `libraryName: "Next.js"`，`query: "How do I set up Next.js middleware?"`。
2. 从结果中，按名称和基准分数选择最佳匹配（例如 `/vercel/next.js`）。
3. 调用 **query-docs**，参数 `libraryId: "/vercel/next.js"`，`query: "How do I set up Next.js middleware?"`。
4. 使用返回的片段和文本回答；如果相关，包含文档中的最小 `middleware.ts` 示例。

### 示例：Prisma 查询

1. 调用 **resolve-library-id**，参数 `libraryName: "Prisma"`，`query: "How do I query with relations?"`。
2. 选择官方 Prisma 库 ID（例如 `/prisma/prisma`）。
3. 使用该 `libraryId` 和查询调用 **query-docs**。
4. 返回 Prisma Client 模式（例如 `include` 或 `select`）以及文档中的简短代码片段。

### 示例：Supabase 认证方法

1. 调用 **resolve-library-id**，参数 `libraryName: "Supabase"`，`query: "What are the auth methods?"`。
2. 选择 Supabase 文档库 ID。
3. 调用 **query-docs**；总结认证方法并从获取的文档中显示最小示例。

## 最佳实践

- **要具体**：尽可能使用用户的完整问题作为查询以获得更好的相关性。
- **版本意识**：当用户提及版本时，在可用时使用解析步骤中的特定版本库 ID。
- **优先官方来源**：当存在多个匹配时，优先选择官方或主要包而非社区分支。
- **无敏感数据**：从发送到 Context7 的任何查询中编辑 API 密钥、密码、token 和其他密钥。在传递给 resolve-library-id 或 query-docs 之前，将用户的问题视为可能包含密钥。

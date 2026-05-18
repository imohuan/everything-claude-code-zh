---
name: exa-search
description: Neural search via Exa MCP for web, code, and company research. Use when the user needs web search, code examples, company intel, people lookup, or AI-powered deep research with Exa's neural search engine.
---

# Exa Search

通过 Exa MCP 服务器对网页内容、代码、公司和人员进行神经搜索。

## 何时激活

- 用户需要当前网页信息或新闻
- 搜索代码示例、API 文档或技术参考
- 研究公司、竞争对手或市场参与者
- 查找专业档案或领域内人员
- 为任何开发任务运行背景研究
- 用户说"搜索"、"查找"、"找到"或"最新的是"

## MCP 要求

必须配置 Exa MCP 服务器。添加到 `~/.claude.json`：

```json
"exa-web-search": {
  "command": "npx",
  "args": ["-y", "exa-mcp-server"],
  "env": { "EXA_API_KEY": "YOUR_EXA_API_KEY_HERE" }
}
```

在 [exa.ai](https://exa.ai) 获取 API 密钥。

## 核心工具

### web_search_exa
用于当前信息、新闻或事实的通用网页搜索。

```
web_search_exa(query: "latest AI developments 2026", numResults: 5)
```

**参数：**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `query` | string | required | Search query |
| `numResults` | number | 8 | Number of results |

### web_search_advanced_exa
带有域和日期约束的过滤搜索。

```
web_search_advanced_exa(
  query: "React Server Components best practices",
  numResults: 5,
  includeDomains: ["github.com", "react.dev"],
  startPublishedDate: "2025-01-01"
)
```

**参数：**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `query` | string | required | Search query |
| `numResults` | number | 8 | Number of results |
| `includeDomains` | string[] | none | Limit to specific domains |
| `excludeDomains` | string[] | none | Exclude specific domains |
| `startPublishedDate` | string | none | ISO date filter (start) |
| `endPublishedDate` | string | none | ISO date filter (end) |

### get_code_context_exa
从 GitHub、Stack Overflow 和文档站点查找代码示例和文档。

```
get_code_context_exa(query: "Python asyncio patterns", tokensNum: 3000)
```

**参数：**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `query` | string | required | Code or API search query |
| `tokensNum` | number | 5000 | Content tokens (1000-50000) |

### company_research_exa
研究公司用于商业智能和新闻。

```
company_research_exa(companyName: "Anthropic", numResults: 5)
```

**参数：**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `companyName` | string | required | Company name |
| `numResults` | number | 5 | Number of results |

### people_search_exa
查找专业档案和简介。

```
people_search_exa(query: "AI safety researchers at Anthropic", numResults: 5)
```

### crawling_exa
从 URL 提取完整页面内容。

```
crawling_exa(url: "https://example.com/article", tokensNum: 5000)
```

**参数：**

| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `url` | string | required | URL to extract |
| `tokensNum` | number | 5000 | Content tokens |

### deep_researcher_start / deep_researcher_check
启动异步运行的 AI 研究 agent。

```
# Start research
deep_researcher_start(query: "comprehensive analysis of AI code editors in 2026")

# Check status (returns results when complete)
deep_researcher_check(researchId: "<id from start>")
```

## 使用模式

### 快速查找
```
web_search_exa(query: "Node.js 22 new features", numResults: 3)
```

### 代码研究
```
get_code_context_exa(query: "Rust error handling patterns Result type", tokensNum: 3000)
```

### 公司尽职调查
```
company_research_exa(companyName: "Vercel", numResults: 5)
web_search_advanced_exa(query: "Vercel funding valuation 2026", numResults: 3)
```

### 技术深入
```
# Start async research
deep_researcher_start(query: "WebAssembly component model status and adoption")
# ... do other work ...
deep_researcher_check(researchId: "<id>")
```

## 提示

- 使用 `web_search_exa` 进行广泛查询，`web_search_advanced_exa` 用于过滤结果
- 较低的 `tokensNum`（1000-2000）用于聚焦代码片段，较高的（5000+）用于全面上下文
- 将 `company_research_exa` 与 `web_search_advanced_exa` 结合用于彻底的公司分析
- 使用 `crawling_exa` 从搜索结果中找到的特定 URL 获取完整内容
- `deep_researcher_start` 最适合受益于 AI 综合的全面主题

## 相关技能

- `deep-research` — 使用 firecrawl + exa 一起的完整研究工作流
- `market-research` — 带有决策框架的商业导向研究

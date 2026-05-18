---
name: deep-research
description: Multi-source deep research using firecrawl and exa MCPs. Searches the web, synthesizes findings, and delivers cited reports with source attribution. Use when the user wants thorough research on any topic with evidence and citations.
---

# Deep Research

使用 firecrawl 和 exa MCP 工具从多个网页来源生成全面的、带引用的研究报告。

## 何时激活

- 用户要求深入研究任何主题
- 竞争分析、技术评估或市场规模
- 对公司、投资者或技术的尽职调查
- 任何需要从多个来源综合的问题
- 用户说"研究"、"深入"、"调查"或"当前状态是"

## MCP 要求

至少以下之一：
- **firecrawl** — `firecrawl_search`、`firecrawl_scrape`、`firecrawl_crawl`
- **exa** — `web_search_exa`、`web_search_advanced_exa`、`crawling_exa`

两者一起提供最佳覆盖。在 `~/.claude.json` 或 `~/.codex/config.toml` 中配置。

## 工作流

### 步骤 1：理解目标

问 1-2 个快速澄清问题：
- "你的目标是什么 — 学习、做决定还是写东西？"
- "你想要什么特定角度或深度？"

如果用户说"就研究一下" — 使用合理的默认值继续。

### 步骤 2：规划研究

将主题分解为 3-5 个研究子问题。例如：
- 主题："AI 对医疗保健的影响"
  - 当今医疗保健中的主要 AI 应用是什么？
  - 测量了哪些临床结果？
  - 监管挑战是什么？
  - 哪些公司在这个领域领先？
  - 市场规模和增长轨迹是什么？

### 步骤 3：执行多源搜索

对于每个子问题，使用可用的 MCP 工具搜索：

**使用 firecrawl：**
```
firecrawl_search(query: "<sub-question keywords>", limit: 8)
```

**使用 exa：**
```
web_search_exa(query: "<sub-question keywords>", numResults: 8)
web_search_advanced_exa(query: "<keywords>", numResults: 5, startPublishedDate: "2025-01-01")
```

**搜索策略：**
- 每个子问题使用 2-3 个不同的关键词变体
- 混合通用和新闻聚焦的查询
- 目标总共 15-30 个独特来源
- 优先：学术、官方、知名新闻 > 博客 > 论坛

### 步骤 4：深度阅读关键来源

对于最有希望的 URL，获取完整内容：

**使用 firecrawl：**
```
firecrawl_scrape(url: "<url>")
```

**使用 exa：**
```
crawling_exa(url: "<url>", tokensNum: 5000)
```

完整阅读 3-5 个关键来源以获取深度。不要仅依赖搜索片段。

### 步骤 5：综合和撰写报告

构建报告结构：

```markdown
# [Topic]: Research Report
*Generated: [date] | Sources: [N] | Confidence: [High/Medium/Low]*

## Executive Summary
[3-5 sentence overview of key findings]

## 1. [First Major Theme]
[Findings with inline citations]
- Key point ([Source Name](url))
- Supporting data ([Source Name](url))

## 2. [Second Major Theme]
...

## 3. [Third Major Theme]
...

## Key Takeaways
- [Actionable insight 1]
- [Actionable insight 2]
- [Actionable insight 3]

## Sources
1. [Title](url) — [one-line summary]
2. ...

## Methodology
Searched [N] queries across web and news. Analyzed [M] sources.
Sub-questions investigated: [list]
```

### 步骤 6：交付

- **短主题**：在聊天中发布完整报告
- **长报告**：发布执行摘要 + 关键要点，将完整报告保存到文件

## 使用子 agent 并行研究

对于广泛的主题，使用 Claude Code 的 Task 工具并行化：

```
Launch 3 research agents in parallel:
1. Agent 1: Research sub-questions 1-2
2. Agent 2: Research sub-questions 3-4
3. Agent 3: Research sub-question 5 + cross-cutting themes
```

每个 agent 搜索、阅读来源并返回发现。主会话综合为最终报告。

## 质量规则

1. **每个声明都需要来源。** 没有无来源的断言。
2. **交叉引用。** 如果只有一个来源这么说，标记为未验证。
3. **近期性很重要。** 优先过去 12 个月的来源。
4. **承认差距。** 如果你找不到某个子问题的良好信息，说出来。
5. **不要幻觉。** 如果你不知道，说"找到的数据不足。"
6. **将事实与推断分开。** 清楚标记估算、预测和意见。

## 示例

```
"Research the current state of nuclear fusion energy"
"Deep dive into Rust vs Go for backend services in 2026"
"Research the best strategies for bootstrapping a SaaS business"
"What's happening with the US housing market right now?"
"Investigate the competitive landscape for AI code editors"
```

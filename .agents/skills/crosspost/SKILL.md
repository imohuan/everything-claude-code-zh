---
name: crosspost
description: Multi-platform content distribution across X, LinkedIn, Threads, and Bluesky. Adapts content per platform using content-engine patterns. Never posts identical content cross-platform. Use when the user wants to distribute content across social platforms.
---

# Crosspost

跨平台分发内容，而不是将其变成四个服装中的相同假帖子。

## 何时激活

- 用户希望在多个平台发布相同的底层想法
- 发布、更新、版本或文章需要特定于平台的版本
- 用户说"交叉发布"、"到处发布这个"或"为 X 和 LinkedIn 适配这个"

## 核心规则

1. 不要在平台间发布相同的副本。
2. 跨平台保留作者的声音。
3. 为约束适配，而非刻板印象。
4. 一个帖子仍应该关于一件事。
5. 如果来源没有赢得 CTA、问题或道德，不要发明它。

## 工作流

### 步骤 1：从主要版本开始

首先选择最强的源版本：
- 原始 X 帖子
- 原始文章
- 发布说明
- 线程
- 备忘录或变更日志

如果源仍需要语音整形，先使用 `content-engine`。

### 步骤 2：捕获语音指纹

如果源语音在当前会话中尚未捕获，先运行 `brand-voice`。

直接使用生成的 `VOICE PROFILE`。
除非用户明确要求此活动的新鲜覆盖，否则不要在此处构建第二个临时语音检查清单。

### 步骤 3：按平台约束适配

### X

- 保持压缩
- 以最尖锐的声明或工件开头
- 仅在单个帖子会崩溃论点时使用线程
- 避免标签和通用填充

### LinkedIn

- 仅添加 niche 外的人所需的上下文
- 不要把它变成假的创始人反思帖子
- 不要仅仅因为是 LinkedIn 就添加关闭问题
- 如果作者自然更尖锐，不要强制抛光"专业语气"

### Threads

- 保持可读和直接
- 不要写假的超休闲创作者文案
- 不要粘贴 LinkedIn 版本并缩短它

### Bluesky

- 保持简洁
- 保留作者的节奏
- 不要依赖标签或 feed 游戏语言

## 发布顺序

默认：
1. 首先发布最强的原生版本
2. 为次要平台适配
3. 仅在用户想要排序帮助时交错时间

除非有用，否则不要添加跨平台引用。大多数时候，帖子应该独立存在。

## 禁止模式

删除并重写以下任何内容：
- "Excited to share"
- "Here's what I learned"
- "What do you think?"
- "link in bio" 除非这确实是真实的
- 不在源材料中的通用"专业收获"段落

## 输出格式

返回：
- 主要平台版本
- 每个请求平台的适配变体
- 关于什么改变及为什么的简短说明
- 用户仍需要解决的任何发布约束

## 质量门

在交付之前：
- 每个版本读起来像同一个作者在不同约束下
- 没有平台版本感觉填充或消毒
- 没有跨平台逐字复制的副本
- 为 LinkedIn 或新闻通讯使用添加的任何额外上下文确实是必要的

## 相关技能

- `brand-voice` 用于可重用的源派生语音捕获
- `content-engine` 用于语音捕获和源整形
- `x-api` 用于 X 发布工作流

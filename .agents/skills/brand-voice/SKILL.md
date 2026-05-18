---
name: brand-voice
description: Build a source-derived writing style profile from real posts, essays, launch notes, docs, or site copy, then reuse that profile across content, outreach, and social workflows. Use when the user wants voice consistency without generic AI writing tropes.
---

# Brand Voice

从真实源材料构建持久的语音配置文件，然后在各处使用该配置文件，而不是从头重新推导风格或默认为通用 AI 文案。

## 何时激活

- 用户希望以特定语音进行内容或外展
- 为 X、LinkedIn、电子邮件、发布帖子、线程或产品更新写作
- 跨渠道适配已知作者的语气
- 现有内容通道需要可重用的风格系统而非一次性模仿

## 源优先级

使用最强的真实源集，按此顺序：

1. 最近的原创 X 帖子和线程
2. 文章、散文、备忘录、发布说明或新闻通讯
3. 有效的真实外展电子邮件或 DM
4. 产品文档、变更日志、README 框架和网站文案

不要使用通用平台范例作为源材料。

## 收集工作流

1. 收集 5 到 20 个代表性样本（如果可用）。
2. 优先近期材料而非旧材料，除非用户说旧写作更规范。
3. 如果源集明显分割，将"公开发布语音"与"私人工作语音"分开。
4. 如果可以使用实时 X 访问，在起草之前使用 `x-api` 拉取最近的原创帖子。
5. 如果网站文案重要，包括当前的 ECC 登录页面和 repo/插件框架。

## 提取什么

- 节奏和句子长度
- 压缩与解释
- 大写规范
- 括号使用
- 问题频率和目的
- 声明的尖锐程度
- 数字、机制或收据出现的频率
- 过渡如何工作
- 作者从不做什么

## 输出契约

生成可重用的 `VOICE PROFILE` 块，下游技能可以直接使用。使用 [references/voice-profile-schema.md](references/voice-profile-schema.md) 中的模式。

保持配置文件结构化且足够短，以便在会话上下文中重用。重点不是文学批评。重点是操作重用。

## Affaan / ECC 默认

如果用户想要 Affaan / ECC 语音且实时源较薄，从这里开始，除非更新的源材料覆盖它：

- 直接、压缩、具体
- 具体细节、机制、收据和数字胜过形容词
- 括号用于限定、缩小或过度澄清
- 大写是常规的，除非有真正的理由打破它
- 问题很少，不应用作诱饵
- 语气可以是尖锐、 blunt、怀疑或干燥
- 过渡应该感觉earned，而非平滑过度

## 严格禁止

删除并重写以下任何内容：

- 假好奇心钩子
- "not X, just Y"
- "no fluff"
- 强制小写
- LinkedIn 思想领袖节奏
- 诱饵问题
- "Excited to share"
- 通用创始人旅程填充
- 玉米括号

## 持久化规则

- 在同一会话中的相关任务间重用最新确认的 `VOICE PROFILE`。
- 如果用户要求持久工件，将配置文件保存在请求的工作空间位置或内存表面。
- 除非用户明确要求，否则不要创建存储个人语音指纹的 repo 跟踪文件。

## 下游使用

在以下之前或之内使用此技能：

- `content-engine`
- `crosspost`
- `lead-intelligence`
- 文章或发布写作
- 跨 X、LinkedIn 和电子邮件的冷或温外展

如果另一个技能已经有部分语音捕获部分，此技能是真相的规范来源。

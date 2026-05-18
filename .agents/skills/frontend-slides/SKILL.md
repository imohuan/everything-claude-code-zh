---
name: frontend-slides
description: Create stunning, animation-rich HTML presentations from scratch or by converting PowerPoint files. Use when the user wants to build a presentation, convert a PPT/PPTX to web, or create slides for a talk/pitch. Helps non-designers discover their aesthetic through visual exploration rather than abstract choices.
---

# Frontend Slides

创建零依赖、动画丰富的 HTML 演示，完全在浏览器中运行。

灵感来自 [zarazhangrui](https://github.com/zarazhangrui) 展示的视觉探索方法。

## 何时激活

- 创建演讲幻灯片、推介幻灯片、研讨会幻灯片或内部演示
- 将 `.ppt` 或 `.pptx` 幻灯片转换为 HTML 演示
- 改进现有 HTML 演示的布局、动画或排版
- 与尚不知道设计偏好的用户一起探索演示风格

## 不可协商

1. **零依赖**：默认使用一个自包含的 HTML 文件，带有内联 CSS 和 JS。
2. **视口适配是强制性的**：每张幻灯片必须适合一个视口，无内部滚动。
3. **展示，而非讲述**：使用视觉预览而非抽象风格问卷。
4. **独特设计**：避免通用紫色渐变、Inter-on-white、模板外观的幻灯片。
5. **生产质量**：保持代码有注释、可访问、响应式和高效。

在生成之前，阅读 `STYLE_PRESETS.md` 获取视口安全 CSS 基础、密度限制、预设目录和 CSS 陷阱。

## 工作流

### 1. 检测模式

选择一条路径：
- **新演示**：用户有主题、笔记或完整草稿
- **PPT 转换**：用户有 `.ppt` 或 `.pptx`
- **增强**：用户已有 HTML 幻灯片并想要改进

### 2. 发现内容

只问最少需要的：
- 目的：推介、教学、会议演讲、内部更新
- 长度：短（5-10）、中（10-20）、长（20+）
- 内容状态：完成的副本、粗略笔记、仅主题

如果用户有内容，请在样式化之前要求他们粘贴。

### 3. 发现风格

默认使用视觉探索。

如果用户已经知道所需的预设，跳过预览直接使用。

否则：
1. 询问幻灯片应该创造什么感觉：印象深刻、充满活力、专注、受到启发。
2. 在 `.ecc-design/slide-previews/` 中生成 **3 个单幻灯片预览文件**。
3. 每个预览必须是自包含的，清晰展示排版/颜色/动画，并保持在大约 100 行幻灯片内容以下。
4. 询问用户保留哪个预览或混合哪些元素。

在将情绪映射到风格时使用 `STYLE_PRESETS.md` 中的预设指南。

### 4. 构建演示

输出：
- `presentation.html`
- `[presentation-name].html`

仅当演示包含提取的或用户提供的图像时使用 `assets/` 文件夹。

必需结构：
- 语义幻灯片部分
- 来自 `STYLE_PRESETS.md` 的视口安全 CSS 基础
- 主题值的 CSS 自定义属性
- 用于键盘、滚轮和触摸导航的演示控制器类
- 用于揭示动画的 Intersection Observer
- 减少动画支持

### 5. 强制视口适配

将此视为硬性门控。

规则：
- 每个 `.slide` 必须使用 `height: 100vh; height: 100dvh; overflow: hidden;`
- 所有类型和间距必须使用 `clamp()` 缩放
- 当内容不适合时，拆分为多张幻灯片
- 永远不要通过缩小文本到可读大小以下来解决溢出
- 永远不允许幻灯片内有滚动条

使用 `STYLE_PRESETS.md` 中的密度限制和强制 CSS 块。

### 6. 验证

在这些尺寸下检查完成的演示：
- 1920x1080
- 1280x720
- 768x1024
- 375x667
- 667x375

如果有浏览器自动化可用，使用它验证没有幻灯片溢出且键盘导航有效。

### 7. 交付

在手递时：
- 删除临时预览文件，除非用户想要保留它们
- 在有用时使用平台适当的打开器打开演示
- 总结文件路径、使用的预设、幻灯片数量和简单的主题自定义点

使用当前操作系统的正确打开器：
- macOS: `open file.html`
- Linux: `xdg-open file.html`
- Windows: `start "" file.html`

## PPT / PPTX 转换

对于 PowerPoint 转换：
1. 优先使用 `python3` 和 `python-pptx` 提取文本、图像和笔记。
2. 如果 `python-pptx` 不可用，询问是否安装它或回退到手动/基于导出的工作流。
3. 保留幻灯片顺序、演讲者笔记和提取的资产。
4. 提取后，运行与新演示相同的风格选择工作流。

保持转换跨平台。当 Python 可以完成工作时不要依赖仅限 macOS 的工具。

## 实现要求

### HTML / CSS

- 除非用户明确想要多文件项目，否则使用内联 CSS 和 JS。
- 字体可以来自 Google Fonts 或 Fontshare。
- 优先使用大气背景、强大的类型层次和清晰的视觉方向。
- 使用抽象形状、渐变、网格、噪点和几何图形而非插图。

### JavaScript

包括：
- 键盘导航
- 触摸/滑动导航
- 鼠标滚轮导航
- 进度指示器或幻灯片索引
- 进入时触发的揭示动画

### 可访问性

- 使用语义结构（`main`、`section`、`nav`）
- 保持对比度可读
- 支持仅键盘导航
- 尊重 `prefers-reduced-motion`

## 内容密度限制

除非用户明确要求更密集的幻灯片且可读性仍然保持，否则使用这些最大值：

| Slide type | Limit |
|------------|-------|
| Title | 1 heading + 1 subtitle + optional tagline |
| Content | 1 heading + 4-6 bullets or 2 short paragraphs |
| Feature grid | 6 cards max |
| Code | 8-10 lines max |
| Quote | 1 quote + attribution |
| Image | 1 image constrained by viewport |

## 反模式

- 没有视觉身份的通用启动渐变
- 系统字体组，除非有意编辑
- 长子弹墙
- 需要滚动的代码块
- 在短屏幕上破坏的固定高度内容框
- 无效的否定 CSS 函数如 `-clamp(...)`

## 相关 ECC 技能

- `frontend-patterns` 用于演示周围的组件和交互模式
- `liquid-glass-design` 当演示有意借用 Apple 玻璃美学时
- `e2e-testing` 如果你需要最终演示的自动化浏览器验证

## 交付清单

- 演示从浏览器中的本地文件运行
- 每张幻灯片适合视口，无需滚动
- 风格独特且有意
- 动画有意义，而非嘈杂
- 尊重减少动画
- 在手递时解释文件路径和自定义点

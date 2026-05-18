---
description: 运行 generator/evaluator 设计循环，用于前端或视觉工作，具有有界迭代和评分。
---

从 $ARGUMENTS 中解析以下内容：
1. `brief` — 用户要创建设计的描述
2. `--max-iterations N` —（可选，默认 10）最大 design-evaluate 循环次数
3. `--pass-threshold N` —（可选，默认 7.5）通过的加权分数（设计模式默认值更高）

## GAN-Style Design Harness

一个双 agent 循环（Generator + Evaluator），专注于前端设计质量。没有 planner — brief 就是 spec。

这与 Anthropic 用于前端设计实验的模式相同，他们看到了创造性的突破，比如使用 CSS perspective 和 doorway navigation 的 3D Dutch art museum。

### 设置
1. 创建 `gan-harness/` 目录
2. 将 brief 直接写入 `gan-harness/spec.md`
3. 编写以设计为中心的 `gan-harness/eval-rubric.md`，额外增加 Design Quality 和 Originality 的权重

### 设计专用 Eval Rubric
```markdown
### Design Quality (weight: 0.35)
### Originality (weight: 0.30)
### Craft (weight: 0.25)
### Functionality (weight: 0.10)
```

注意：Originality 权重更高（0.30 vs 0.20）以推动创造性突破。Functionality 权重较低，因为设计模式专注于视觉质量。

### 循环
与 `/project:gan-build` Phase 2 相同，但：
- 跳过 planner
- 使用以设计为中心的 rubric
- Generator 提示强调视觉质量而非功能完整性
- Evaluator 提示强调"这能赢得设计奖吗？"而非"所有功能都能工作吗？"

### 与 gan-build 的关键区别
Generator 被告知："你的主要目标是视觉卓越。一个令人惊叹的未完成应用胜过功能齐全但丑陋的应用。追求创造性飞跃 — 不寻常的布局、自定义动画、独特的色彩运用。"

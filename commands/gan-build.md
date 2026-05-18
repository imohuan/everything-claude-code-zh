---
description: 运行 generator/evaluator 构建循环，用于具有有界迭代和评分的实现任务。
---

从 $ARGUMENTS 中解析以下内容：
1. `brief` — 用户要构建内容的一行描述
2. `--max-iterations N` —（可选，默认 15）最大 generator-evaluator 循环次数
3. `--pass-threshold N` —（可选，默认 7.0）通过的加权分数
4. `--skip-planner` —（可选）跳过 planner，假设 spec.md 已存在
5. `--eval-mode MODE` —（可选，默认 "playwright"）可选值：playwright、screenshot、code-only

## GAN-Style Harness Build

此命令编排一个受 Anthropic 2026 年 3 月 harness design 论文启发的三 agent 构建循环。

### Phase 0：设置
1. 在项目根目录创建 `gan-harness/` 目录
2. 创建子目录：`gan-harness/feedback/`、`gan-harness/screenshots/`
3. 如果尚未初始化，初始化 git
4. 记录开始时间和配置

### Phase 1：规划（Planner Agent）
除非设置了 `--skip-planner`：
1. 通过 Task tool 启动 `gan-planner` agent，传入用户的 brief
2. 等待它生成 `gan-harness/spec.md` 和 `gan-harness/eval-rubric.md`
3. 向用户展示 spec 摘要
4. 进入 Phase 2

### Phase 2：Generator-Evaluator 循环
```
iteration = 1
while iteration <= max_iterations:

    # GENERATE
    通过 Task tool 启动 gan-generator agent：
    - 读取 spec.md
    - 如果 iteration > 1：读取 feedback/feedback-{iteration-1}.md
    - 构建/改进应用程序
    - 确保 dev server 正在运行
    - 提交更改

    # 等待 generator 完成

    # EVALUATE
    通过 Task tool 启动 gan-evaluator agent：
    - 读取 eval-rubric.md 和 spec.md
    - 测试 live application（模式：playwright/screenshot/code-only）
    - 根据 rubric 评分
    - 将反馈写入 feedback/feedback-{iteration}.md

    # 等待 evaluator 完成

    # 检查分数
    读取 feedback/feedback-{iteration}.md
    提取加权总分

    if score >= pass_threshold:
        记录 "PASSED at iteration {iteration} with score {score}"
        跳出循环

    if iteration >= 3 and score has not improved in last 2 iterations:
        记录 "PLATEAU detected — stopping early"
        跳出循环

    iteration += 1
```

### Phase 3：摘要
1. 读取所有反馈文件
2. 显示最终分数和迭代历史
3. 显示分数进展：`iteration 1: 4.2 → iteration 2: 5.8 → ... → iteration N: 7.5`
4. 列出最终评估中的任何剩余问题
5. 报告总时间和估算成本

### 输出

```markdown
## GAN Harness Build Report

**Brief:** [original prompt]
**Result:** PASS/FAIL
**Iterations:** N / max
**Final Score:** X.X / 10

### Score Progression
| Iter | Design | Originality | Craft | Functionality | Total |
|------|--------|-------------|-------|---------------|-------|
| 1 | ... | ... | ... | ... | X.X |
| 2 | ... | ... | ... | ... | X.X |
| N | ... | ... | ... | ... | X.X |

### Remaining Issues
- [Any issues from final evaluation]

### Files Created
- gan-harness/spec.md
- gan-harness/eval-rubric.md
- gan-harness/feedback/feedback-001.md through feedback-NNN.md
- gan-harness/generator-state.md
- gan-harness/build-report.md
```

将完整报告写入 `gan-harness/build-report.md`。

---
description: 回答快速侧边问题，不中断或丢失当前任务的上下文。回答后自动恢复工作。
---

# Aside 命令

在任务中途提问并获得即时、专注的回答 — 然后从离开的地方继续。当前任务、文件和上下文永远不会被修改。

## 何时使用

- 当 Claude 工作时你对某事感到好奇，不想失去动力
- 你需要快速解释 Claude 当前正在编辑的代码
- 你想获得第二意见或澄清某个决定，而不偏离任务
- 你需要在 Claude 继续之前理解错误、概念或模式
- 你想问与当前任务无关的内容，而不开始新会话

## 用法

```
/aside <your question>
/aside what does this function actually return?
/aside is this pattern thread-safe?
/aside why are we using X instead of Y here?
/aside what's the difference between foo() and bar()?
/aside should we be worried about the N+1 query we just added?
```

## 流程

### 步骤 1：冻结当前任务状态

在回答任何问题之前， mentally note：
- 当前活动任务是什么？（正在处理什么文件、功能或问题）
- 调用 `/aside` 时正在进行哪一步？
- 接下来要做什么？

在 aside 期间不要触摸、编辑、创建或删除任何文件。

### 步骤 2：直接回答问题

以最简洁但仍完整有用的形式回答问题。

- 先给出答案，而非推理
- 保持简短 — 如果需要完整解释，可以在任务结束后深入说明
- 如果问题关于当前正在处理的文件或代码，精确引用（文件路径和行号，如果相关）
- 如果需要读取文件，读取它 — 但只读，绝不写入

将响应格式化为：

```
ASIDE: [简要重述问题]

[你的答案]

— Back to task: [一行描述正在做什么]
```

### 步骤 3：恢复主要任务

在给出答案后，立即从暂停的确切点继续活动任务。除非 aside 答案揭示了阻塞点或需要重新考虑当前方法的原因（见边界情况），否则不要请求恢复许可。

---

## 边界情况

**未提供问题（`/aside` 后面没有内容）：**
回复：
```
ASIDE: no question provided

What would you like to know? (ask your question and I'll answer without losing the current task context)

— Back to task: [一行描述正在做什么]
```

**问题揭示了当前任务的潜在问题：**
在恢复之前明确标记：
```
ASIDE: [answer]

WARNING: Note: This answer suggests [issue] with the current approach. Want to address this before continuing, or proceed as planned?
```
等待用户决定后再恢复。

**问题实际上是任务重定向（不是侧边问题）：**
如果问题暗示改变正在构建的内容（例如 `/aside actually, let's use Redis instead`），澄清：
```
ASIDE: That sounds like a direction change, not just a side question.
Do you want to:
  (a) Answer this as information only and keep the current plan
  (b) Pause the current task and change approach
```
等待用户回答 — 不要做假设。

**问题关于当前打开的文件或代码：**
从 live context 回答。如果文件在会话早些时候已读取，直接引用。如果没有，现在读取它（只读）并用 file:line 引用回答。

**没有活动任务（调用 `/aside` 时没有进行中的内容）：**
仍然使用标准包装器以保持响应形状一致：
```
ASIDE: [简要重述问题]

[你的答案]

— Back to task: no active task to resume
```

**问题需要长答案：**
简洁地给出必要答案，然后提供：
```
That's the short version. Want a deeper explanation after we finish [current task]?
```

**连续多个 `/aside` 问题：**
依次回答每个问题。在最后一个答案后，恢复主要任务。不要在一系列 asides 中丢失任务状态。

**Aside 答案暗示需要代码更改：**
注意需要的更改，但不要在 aside 期间进行：
```
ASIDE: [answer]

 Worth fixing: [what should be changed]. I'll flag this after the current task unless you want to address it now.
```

**问题模糊或太笼统：**
问一个澄清问题 — 获取回答问题所需信息的最短问题。不要问多个问题。

---

## 示例输出

```
User: /aside what does fetchWithRetry() actually do?

ASIDE: what does fetchWithRetry() do?

fetchWithRetry() (src/api/retry.ts:12) attempts the request up to 3 times with
exponential backoff (250ms → 500ms → 1s). It only retries on 5xx responses and
network errors — 4xx errors are treated as final and not retried.

— Back to task: refactoring the auth middleware in src/middleware/auth.ts
```

```
User: /aside is the approach we're taking thread-safe?

ASIDE: is the current approach thread-safe?

No — the shared cache object in src/cache/store.ts:34 is mutated without locking.
Under concurrent requests this is a race condition. It's low risk in a single-process
Node.js server but would be a real problem with worker threads or clustering.

WARNING: Note: This could affect the feature we're building. Want to address this now or continue and fix it in a follow-up?
```

---

## 说明

- Aside 期间永远不要修改文件 — 仅限只读访问
- Aside 是对话暂停，不是新任务 — 原始任务必须始终恢复
- 保持答案专注：目标是快速解除用户阻塞，而不是讲课
- 如果 aside 引发了更大的讨论，先完成当前任务，除非 aside 揭示了阻塞点
- Asides 不会保存到会话文件中，除非与任务结果明确相关

---
description: 从 ~/.claude/session-data/ 加载最近的会话文件，并从上次会话结束的完整上下文恢复工作。
---

# Resume Session Command

加载上次保存的会话状态并在做任何工作之前完全定位。
此命令是 `/save-session` 的对应命令。

## When to Use

- 开始新会话以继续前一天的工作
- 因上下文限制而开始新会话后
- 从其他来源交接会话文件时（只需提供文件路径）
- 任何你拥有会话文件并希望 Claude 在继续之前完全吸收它的时候

## Usage

```
/resume-session                                                      # 加载 ~/.claude/session-data/ 中最近的文件
/resume-session 2024-01-15                                           # 加载该日期最近的会话
/resume-session ~/.claude/session-data/2024-01-15-abc123de-session.tmp  # 加载当前的 short-id 会话文件
/resume-session ~/.claude/sessions/2024-01-15-session.tmp               # 加载特定的 legacy 格式文件
```

## Process

### Step 1: Find the session file

如果未提供参数：

1. 检查 `~/.claude/session-data/`
2. 选择最近修改的 `*-session.tmp` 文件
3. 如果文件夹不存在或没有匹配的文件，告诉用户：
   ```
   No session files found in ~/.claude/session-data/
   Run /save-session at the end of a session to create one.
   ```
   然后停止。

如果提供了参数：

- 如果看起来像日期（`YYYY-MM-DD`），先搜索 `~/.claude/session-data/`，然后搜索旧版
  `~/.claude/sessions/`，查找匹配 `YYYY-MM-DD-session.tmp`（旧版格式）或
  `YYYY-MM-DD-<shortid>-session.tmp`（当前格式）的文件
  并加载该日期最近修改的变体
- 如果看起来像文件路径，直接读取该文件
- 如果未找到，清晰报告并停止

### Step 2: Read the entire session file

读取完整文件。暂时不要总结。

### Step 3: Confirm understanding

以以下确切格式回复结构化简报：

```
SESSION LOADED: [actual resolved path to the file]
════════════════════════════════════════════════

PROJECT: [project name / topic from file]

WHAT WE'RE BUILDING:
[2-3 sentence summary in your own words]

CURRENT STATE:
PASS: Working: [count] items confirmed
 In Progress: [list files that are in progress]
 Not Started: [list planned but untouched]

WHAT NOT TO RETRY:
[list every failed approach with its reason — this is critical]

OPEN QUESTIONS / BLOCKERS:
[list any blockers or unanswered questions]

NEXT STEP:
[exact next step if defined in the file]
[if not defined: "No next step defined — recommend reviewing 'What Has NOT Been Tried Yet' together before starting"]

════════════════════════════════════════════════
Ready to continue. What would you like to do?
```

### Step 4: Wait for the user

不要自动开始工作。不要碰任何文件。等待用户说下一步做什么。

如果会话文件中明确定义了下一步，且用户说 "continue" 或 "yes" 或类似内容——继续执行那个确切的下一步。

如果未定义下一步——询问用户从哪里开始，并可选择从 "What Has NOT Been Tried Yet" 部分建议一个方法。

---

## Edge Cases

**同一日期的多个会话**（`2024-01-15-session.tmp`、`2024-01-15-abc123de-session.tmp`）：
加载该日期最近修改的匹配文件，无论它使用旧版 no-id 格式还是当前 short-id 格式。

**会话文件引用了不再存在的文件：**
在简报中注明——"WARNING: `path/to/file.ts` referenced in session but not found on disk."

**会话文件来自 7 天以上：**
注明间隔——"WARNING: This session is from N days ago (threshold: 7 days). Things may have changed."——然后正常继续。

**用户直接提供文件路径（例如从队友转发）：**
读取并遵循相同的简报流程——格式无论来源都相同。

**会话文件为空或格式错误：**
报告："Session file found but appears empty or unreadable. You may need to create a new one with /save-session."

---

## Example Output

```
SESSION LOADED: /Users/you/.claude/session-data/2024-01-15-abc123de-session.tmp
════════════════════════════════════════════════

PROJECT: my-app — JWT Authentication

WHAT WE'RE BUILDING:
User authentication with JWT tokens stored in httpOnly cookies.
Register and login endpoints are partially done. Route protection
via middleware hasn't been started yet.

CURRENT STATE:
PASS: Working: 3 items (register endpoint, JWT generation, password hashing)
 In Progress: app/api/auth/login/route.ts (token works, cookie not set yet)
 Not Started: middleware.ts, app/login/page.tsx

WHAT NOT TO RETRY:
FAIL: Next-Auth — conflicts with custom Prisma adapter, threw adapter error on every request
FAIL: localStorage for JWT — causes SSR hydration mismatch, incompatible with Next.js

OPEN QUESTIONS / BLOCKERS:
- Does cookies().set() work inside a Route Handler or only Server Actions?

NEXT STEP:
In app/api/auth/login/route.ts — set the JWT as an httpOnly cookie using
cookies().set('token', jwt, { httpOnly: true, secure: true, sameSite: 'strict' })
then test with Postman for a Set-Cookie header in the response.

════════════════════════════════════════════════
Ready to continue. What would you like to do?
```

---

## Notes

- 加载时永远不要修改会话文件——它是只读的历史记录
- 简报格式是固定的——即使部分为空也不要跳过
- "What Not To Retry" 必须始终显示，即使只说 "None"——它太重要了不能错过
- 恢复后，用户可能想在新会话结束时再次运行 `/save-session` 以创建新的 dated 文件

---
name: video-editing
description: AI-assisted video editing workflows for cutting, structuring, and augmenting real footage. Covers the full pipeline from raw capture through FFmpeg, Remotion, ElevenLabs, fal.ai, and final polish in Descript or CapCut. Use when the user wants to edit video, cut footage, create vlogs, or build video content.
---

# Video Editing

对真实素材的 AI 辅助编辑。不是从提示生成。快速编辑现有视频。

## 何时激活

- 用户希望编辑、裁剪或构建视频素材
- 将长录制转换为短视频内容
- 从原始捕获构建 vlog、教程或演示视频
- 为现有视频添加覆盖层、字幕、音乐或配音
- 为不同平台重新构图视频（YouTube、TikTok、Instagram）
- 用户说"编辑视频"、"裁剪这个素材"、"制作 vlog"或"视频工作流"

## 核心论点

当你不再要求 AI 创建整个视频，而是开始使用它来压缩、构建和增强真实素材时，AI 视频编辑才有用。价值不在于生成。价值在于压缩。

## 流水线

```
Screen Studio / 原始素材
  → Claude / Codex
  → FFmpeg
  → Remotion
  → ElevenLabs / fal.ai
  → Descript 或 CapCut
```

每个层都有特定的工作。不要跳过层。不要试图让一个工具做所有事情。

## 层 1：捕获（Screen Studio / 原始素材）

收集源材料：
- **Screen Studio**：用于应用演示、编码会话、浏览器工作流的精美屏幕录制
- **原始相机素材**：vlog 素材、采访、活动录制
- **通过 VideoDB 的桌面捕获**：带有实时上下文的会话录制（参见 `videodb` 技能）

输出：准备好组织的原始文件。

## 层 2：组织（Claude / Codex）

使用 Claude Code 或 Codex 来：
- **转录和标记**：生成转录稿，识别主题和话题
- **规划结构**：决定保留什么、裁剪什么、什么顺序有效
- **识别死区**：找到停顿、跑题、重复拍摄
- **生成编辑决策列表**：裁剪的时间戳、要保留的片段
- **搭建 FFmpeg 和 Remotion 代码**：生成命令和组合

```
Example prompt:
"Here's the transcript of a 4-hour recording. Identify the 8 strongest segments
for a 24-minute vlog. Give me FFmpeg cut commands for each segment."
```

这一层关乎结构，而非最终的创意品味。

## 层 3：确定性裁剪（FFmpeg）

FFmpeg 处理无聊但关键的工作：分割、修剪、连接和预处理。

### 按时间戳提取片段

```bash
ffmpeg -i raw.mp4 -ss 00:12:30 -to 00:15:45 -c copy segment_01.mp4
```

### 从编辑决策列表批量裁剪

```bash
#!/bin/bash
# cuts.txt: start,end,label
while IFS=, read -r start end label; do
  ffmpeg -i raw.mp4 -ss "$start" -to "$end" -c copy "segments/${label}.mp4"
done < cuts.txt
```

### 连接片段

```bash
# Create file list
for f in segments/*.mp4; do echo "file '$f'"; done > concat.txt
ffmpeg -f concat -safe 0 -i concat.txt -c copy assembled.mp4
```

### 创建代理以加快编辑

```bash
ffmpeg -i raw.mp4 -vf "scale=960:-2" -c:v libx264 -preset ultrafast -crf 28 proxy.mp4
```

### 提取音频用于转录

```bash
ffmpeg -i raw.mp4 -vn -acodec pcm_s16le -ar 16000 audio.wav
```

### 标准化音频级别

```bash
ffmpeg -i segment.mp4 -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:v copy normalized.mp4
```

## 层 4：可编程组合（Remotion）

Remotion 将编辑问题转化为可组合的代码。用于传统编辑器令人痛苦的事情：

### 何时使用 Remotion

- 覆盖层：文本、图像、品牌、下三分之一
- 数据可视化：图表、统计、动画数字
- 动态图形：过渡、解释动画
- 可组合场景：跨视频的可重用模板
- 产品演示：带注释的截图、UI 高亮

### 基本 Remotion 组合

```tsx
import { AbsoluteFill, Sequence, Video, useCurrentFrame } from "remotion";

export const VlogComposition: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill>
      {/* Main footage */}
      <Sequence from={0} durationInFrames={300}>
        <Video src="/segments/intro.mp4" />
      </Sequence>

      {/* Title overlay */}
      <Sequence from={30} durationInFrames={90}>
        <AbsoluteFill style={{
          justifyContent: "center",
          alignItems: "center",
        }}>
          <h1 style={{
            fontSize: 72,
            color: "white",
            textShadow: "2px 2px 8px rgba(0,0,0,0.8)",
          }}>
            The AI Editing Stack
          </h1>
        </AbsoluteFill>
      </Sequence>

      {/* Next segment */}
      <Sequence from={300} durationInFrames={450}>
        <Video src="/segments/demo.mp4" />
      </Sequence>
    </AbsoluteFill>
  );
};
```

### 渲染输出

```bash
npx remotion render src/index.ts VlogComposition output.mp4
```

参见 [Remotion 文档](https://www.remotion.dev/docs) 获取详细模式和 API 参考。

## 层 5：生成资产（ElevenLabs / fal.ai）

只生成你需要的东西。不要生成整个视频。

### 使用 ElevenLabs 配音

```python
import os
import requests

resp = requests.post(
    f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
    headers={
        "xi-api-key": os.environ["ELEVENLABS_API_KEY"],
        "Content-Type": "application/json"
    },
    json={
        "text": "Your narration text here",
        "model_id": "eleven_turbo_v2_5",
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}
    }
)
with open("voiceover.mp3", "wb") as f:
    f.write(resp.content)
```

### 使用 fal.ai 生成音乐和音效

使用 `fal-ai-media` 技能用于：
- 背景音乐生成
- 音效（ThinkSound 模型用于视频转音频）
- 过渡音效

### 使用 fal.ai 生成视觉

用于不存在的插入镜头、缩略图或 b-roll：
```
generate(model_name: "fal-ai/nano-banana-pro", input: {
  "prompt": "professional thumbnail for tech vlog, dark background, code on screen",
  "image_size": "landscape_16_9"
})
```

### VideoDB 生成音频

如果配置了 VideoDB：
```python
voiceover = coll.generate_voice(text="Narration here", voice="alloy")
music = coll.generate_music(prompt="lo-fi background for coding vlog", duration=120)
sfx = coll.generate_sound_effect(prompt="subtle whoosh transition")
```

## 层 6：最终润色（Descript / CapCut）

最后一层是人工。使用传统编辑器用于：
- **节奏**：调整感觉太快或太慢的裁剪
- **字幕**：自动生成，然后手动清理
- **调色**：基本校正和情绪
- **最终音频混合**：平衡语音、音乐和音效级别
- **导出**：平台特定格式和质量设置

这是品味所在之处。AI 清除重复性工作。你做出最终决定。

## 社交媒体重新构图

不同平台需要不同的宽高比：

| Platform | Aspect Ratio | Resolution |
|----------|-------------|------------|
| YouTube | 16:9 | 1920x1080 |
| TikTok / Reels | 9:16 | 1080x1920 |
| Instagram Feed | 1:1 | 1080x1080 |
| X / Twitter | 16:9 or 1:1 | 1280x720 or 720x720 |

### 使用 FFmpeg 重新构图

```bash
# 16:9 to 9:16 (center crop)
ffmpeg -i input.mp4 -vf "crop=ih*9/16:ih,scale=1080:1920" vertical.mp4

# 16:9 to 1:1 (center crop)
ffmpeg -i input.mp4 -vf "crop=ih:ih,scale=1080:1080" square.mp4
```

### 使用 VideoDB 重新构图

```python
# Smart reframe (AI-guided subject tracking)
reframed = video.reframe(start=0, end=60, target="vertical", mode=ReframeMode.smart)
```

## 场景检测和自动裁剪

### FFmpeg 场景检测

```bash
# Detect scene changes (threshold 0.3 = moderate sensitivity)
ffmpeg -i input.mp4 -vf "select='gt(scene,0.3)',showinfo" -vsync vfr -f null - 2>&1 | grep showinfo
```

### 静音检测用于自动裁剪

```bash
# Find silent segments (useful for cutting dead air)
ffmpeg -i input.mp4 -af silencedetect=noise=-30dB:d=2 -f null - 2>&1 | grep silence
```

### 亮点提取

使用 Claude 分析转录稿 + 场景时间戳：
```
"Given this transcript with timestamps and these scene change points,
identify the 5 most engaging 30-second clips for social media."
```

## 每个工具最擅长什么

| Tool | Strength | Weakness |
|------|----------|----------|
| Claude / Codex | 组织、规划、代码生成 | 不是创意品味层 |
| FFmpeg | 确定性裁剪、批处理、格式转换 | 无可视编辑 UI |
| Remotion | 可编程覆盖层、可组合场景、可重用模板 | 非开发者学习曲线 |
| Screen Studio | 立即可用的精美屏幕录制 | 仅限屏幕捕获 |
| ElevenLabs | 语音、旁白、音乐、音效 | 不是工作流的中心 |
| Descript / CapCut | 最终节奏、字幕、润色 | 手动，不可自动化 |

## 关键原则

1. **编辑，而非生成。** 此工作流用于裁剪真实素材，而非从提示创建。
2. **结构先于风格。** 在接触任何视觉内容之前，在层 2 中把故事弄对。
3. **FFmpeg 是骨干。** 无聊但关键。长素材变得可管理的地方。
4. **Remotion 用于可重复性。** 如果你要做多次以上，把它做成 Remotion 组件。
5. **选择性生成。** 只对不存在的资产使用 AI 生成，而不是所有东西。
6. **品味是最后一层。** AI 清除重复性工作。你做出最终的创意决定。

## 相关技能

- `fal-ai-media` — AI 图像、视频和音频生成
- `videodb` — 服务器端视频处理、索引和流媒体
- `content-engine` — 平台原生内容分发

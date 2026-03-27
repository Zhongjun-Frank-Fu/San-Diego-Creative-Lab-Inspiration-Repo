# 📖 看图讲故事

> 🏆 Build with TRAE & Z.ai Hackathon — 参考案例 04 (中级)

上传 1-5 张照片 → GLM-4.6V 视觉模型理解每张图 → GLM-5 编织连贯故事 → CogView-4 生成封面。最终以绘本翻页样式展示。展示 Z.ai **多模态全链路**能力。

**Pipeline**: Vision (图片理解) → Text (故事生成) → Image (封面创作)

## 🚀 3 步启动

```bash
git clone https://github.com/YOUR_USERNAME/photo-storyteller.git
cd photo-storyteller
npm install
cp .env.example .env   # 填入 VITE_ZAI_API_KEY
npm run dev
```

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **Z.ai GLM-4.6V** | 多模态视觉理解 — 描述每张照片内容 |
| **Z.ai GLM-5** | 故事编写 (流式) + 封面 prompt 提取 |
| **Z.ai CogView-4** | 封面插图生成 |
| **React 18 + Vite** | 前端框架 |

## 📦 多模态 Pipeline 详解

```
照片 1-5 ──→ GLM-4.6V (描述) ──→ GLM-5 (编故事, 流式) ──→ CogView-4 (封面)
    ↓              ↓                      ↓                       ↓
  上传压缩      "沙滩上一对..."      "林夏还在走着..."         封面插图 URL
```

### Step 1: GLM-4.6V 图片理解

```javascript
const description = await describeImage(base64, "详细描述照片内容");
// → "金色沙滩延伸到远方，一对年轻人赤脚走在潮湿的沙滩上..."
```

### Step 2: GLM-5 故事生成 (流式)

```javascript
const story = await generateStory(descriptions, {
  style: "温暖治愈",
  onChunk: (token) => updateUI(token), // 打字机效果
});
```

### Step 3: CogView-4 封面

```javascript
// 先从故事中自动提取最佳视觉场景
const coverPrompt = await extractCoverPrompt(story);
// → "two young people walking on golden beach at sunset, warm light..."

// 再生成封面图
const { coverUrl } = await generateCover(story);
```

## ✨ 功能特性

- **拖拽上传**: 支持 1-5 张照片，自动压缩到 1024px
- **5 种故事风格**: 温暖治愈 · 悬疑冒险 · 科幻想象 · 幽默搞笑 · 文艺清新
- **流式写作**: 故事逐字输出，打字机效果
- **绘本浏览器**: 封面页 + 左图右文翻页，键盘 ← → 导航
- **HTML 导出**: 一键导出为可独立打开的 HTML 文件，发给朋友直接看

## 📁 文件结构

```
photo-storyteller/
├── src/
│   ├── App.jsx                  # 主组件 (Pipeline 编排)
│   ├── api/
│   │   ├── config.js            # Z.ai 配置
│   │   ├── zai-vision.js        # GLM-4.6V 图片理解
│   │   ├── zai-story.js         # GLM-5 故事 + 封面 prompt
│   │   └── zai-cover.js         # CogView-4 封面生成
│   ├── components/
│   │   ├── PhotoUploader.jsx    # 拖拽上传 + 缩略图
│   │   └── StoryViewer.jsx      # 绘本翻页展示
│   ├── prompts/
│   │   ├── describe.js          # 图片描述 Prompt
│   │   └── narrate.js           # 故事编写 Prompt
│   └── utils/
│       └── image-utils.js       # 压缩 / 缩略图 / base64
├── mock/data.js
├── package.json
└── README.md
```

## 🎯 扩展建议

### 🟢 简单 (10 分钟)
- 修改故事风格 Prompt (编辑 `prompts/narrate.js`)
- 给绘本加背景音乐 (HTML `<audio>` 标签)

### 🟡 中等 (30 分钟)
- TTS 朗读故事 (Web Speech API)
- 给每个段落也生成配图 (多次调用 CogView-4)
- 支持视频截帧输入

### 🔴 进阶 (1 小时)
- 接入 CogVideoX 将故事生成为短视频
- 加入 AI 对话模式: "把结尾改成悲伤的"
- 多人协作: 不同人上传不同照片，合成一个故事

## License

MIT

---

*GLM-4.6V (识图) + GLM-5 (写作) + CogView-4 (绘图) · React + Vite*

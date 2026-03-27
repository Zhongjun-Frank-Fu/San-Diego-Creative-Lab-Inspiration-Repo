# 🌊 Vibe 翻译器

> 🏆 Build with TRAE & Z.ai Hackathon — 参考案例 01 (入门)

输入任意文字，选择一种"氛围"，让 Z.ai GLM-5 帮你"翻译"成完全不同的风格。CogView-4 还会根据翻译结果自动生成一张配图。

**内置 5 种风格**: 正式商务 · Z世代网络语 · 古风文言文 · 海盗腔 · 莎士比亚

<!-- 效果截图 (TODO: 替换为实际截图) -->
<!-- ![demo](https://via.placeholder.com/800x400?text=Demo+Screenshot) -->

## 🚀 3 步启动

### 1. 获取代码

```bash
# Fork 本仓库, 然后克隆到本地
git clone https://github.com/YOUR_USERNAME/vibe-translator.git
cd vibe-translator
```

### 2. 配置 API Key

前往 [Z.ai 开放平台](https://open.z.ai/) 注册并获取 API Key。

> 不需要 `.env` 文件！打开页面后直接在顶部输入框粘贴 Key 即可。
> Key 会自动保存在浏览器 localStorage 中。

### 3. 启动

**方式 A — 直接打开** (最简单):
```bash
# macOS
open index.html

# 或任何浏览器直接打开 index.html
```

> ⚠️ 由于 ES Module 的限制，直接双击打开 `index.html` 可能遇到 CORS 问题。
> 推荐使用下面的方式 B。

**方式 B — 本地服务器** (推荐):
```bash
# Python (内置)
python3 -m http.server 3000

# 或 Node.js
npx serve .

# 或 TRAE 内置
# 在 TRAE 中打开项目文件夹, 右键 index.html → Open with Live Server
```

然后浏览器打开 `http://localhost:3000`

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **TRAE AI** | IDE + SOLO mode 生成代码 |
| **Z.ai GLM-5** | 文本风格转换 (流式输出) |
| **Z.ai CogView-4** | 根据翻译结果生成配图 |
| **HTML / CSS / JS** | 纯前端, 零框架, 零 npm install |

## 📦 Z.ai API 调用说明

本项目使用了 2 个 Z.ai API:

### 1. GLM-5 Chat (流式)

```javascript
import { chatStream } from "./js/zai-utils.js";

await chatStream("明天开会别迟到", {
  system: "你是一个古代文人...", // 加载自 prompts/*.txt
  temperature: 0.85,
  onChunk: (token) => {
    // 每个 token 实时显示 (打字机效果)
    output.textContent += token;
  },
});
```

### 2. CogView-4 图片生成

```javascript
import { generateImage } from "./js/zai-utils.js";

const { url } = await generateImage(
  "traditional Chinese ink painting, misty mountains...",
  { size: "1344x768" }
);
document.getElementById("img").src = url;
```

## 📁 文件结构

```
vibe-translator/
├── index.html              # 主页面 (单页应用)
├── css/
│   └── style.css           # 暗色主题样式
├── js/
│   ├── zai-utils.js        # Z.ai API 封装 (chat + image)
│   └── app.js              # 主逻辑 (选风格 → 翻译 → 配图)
├── prompts/
│   ├── formal.txt          # 正式商务风
│   ├── genz.txt            # Z世代网络语
│   ├── classical.txt       # 古风文言文
│   ├── pirate.txt          # 海盗腔 (英文)
│   ├── shakespeare.txt     # 莎士比亚 (英文)
│   └── custom-template.txt # 空模板 (参与者自创)
├── mock/
│   └── data.js             # 离线演示数据
├── .env.example
├── README.md
└── LICENSE
```

## 🎯 扩展建议 (Hackathon 加分项)

### 🟢 简单 (10 分钟)

- **新增一种风格**: 复制 `prompts/custom-template.txt`，填入你的创意（如东北话、rapper 风格、猫猫语），然后在 `app.js` 的 `VIBES` 数组里加一行
- **修改配图风格**: 在 `app.js` 的 `buildImagePrompt()` 函数中调整主题关键词

### 🟡 中等 (30 分钟)

- **加入 TTS 朗读**: 用 Web Speech API (`speechSynthesis`) 朗读翻译结果
- **历史记录**: 用 `localStorage` 保存翻译历史，加一个"历史"面板
- **分享功能**: 生成一张图片卡片（Canvas 合成翻译文本 + 配图），可分享到社交媒体

### 🔴 进阶 (1 小时)

- **文件上传**: 支持上传 `.txt` 文件批量翻译
- **双语对照**: 左右分栏显示原文和翻译
- **自定义 Prompt 编辑器**: 让用户在界面上实时编辑 System Prompt 并预览效果

## 💡 TRAE 使用技巧

在 TRAE 中打开本项目后，你可以:

1. **SOLO mode**: 跟 TRAE 说 "给 vibes 数组添加一个东北话风格，并创建对应的 prompt 文件"
2. **Builder mode**: 跟 TRAE 说 "给翻译结果加一个朗读按钮，使用 Web Speech API"
3. **代码审查**: 选中 `app.js` 的 `onTranslate` 函数 → 右键 → "Explain this code"

## License

MIT

---

*Built for the "Build with TRAE & Z.ai @ San Diego" Hackathon*
*Powered by GLM-5 + CogView-4 · Zero dependencies · Pure HTML/JS*

# 🏭 AI Meme 工厂

> 🏆 Build with TRAE & Z.ai Hackathon — 参考案例 02 (入门)

输入一个话题或心情，GLM-5 自动生成搞笑 meme 文案（上下文字），CogView-4 生成背景图，Canvas API 合成完整 meme 图片。支持 4 种样式预设、实时编辑文字、一键下载 PNG。

**亮点**: 你可以编辑 AI 生成的文案，切换不同样式，实时预览效果 —— 真正的 meme 创作工作台。

## 🚀 3 步启动

### 1. 获取代码

```bash
git clone https://github.com/YOUR_USERNAME/meme-factory.git
cd meme-factory
```

### 2. 配置 API Key

前往 [Z.ai 开放平台](https://open.z.ai/) 注册并获取 API Key。

### 3. 启动

```bash
# 推荐
python3 -m http.server 3000
# 或
npx serve .
```

打开 `http://localhost:3000`，粘贴 API Key，输入话题，开始！

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **TRAE AI** | IDE + SOLO mode |
| **Z.ai GLM-5** | Meme 文案生成 (JSON 结构化输出) |
| **Z.ai CogView-4** | Meme 背景图生成 |
| **Canvas API** | 图片合成 (文字 + 背景 + 描边/阴影) |
| **HTML / CSS / JS** | 纯前端, 零依赖 |

## 📦 核心 API 调用

### GLM-5 — 结构化 JSON 输出

```javascript
// meme-engine.js 中的核心逻辑
const { text } = await chatComplete(topic, {
  system: memeGenPrompt,  // 加载自 prompts/meme-gen.txt
  temperature: 0.9,       // 高创意
});

const meme = JSON.parse(text);
// meme = {
//   top: "代码一次跑通了",
//   bottom: "然后我醒了",
//   image_prompt: "a programmer sleeping at desk...",
//   mood: "relatable"
// }
```

### CogView-4 — 背景图生成

```javascript
const { url } = await generateImage(meme.image_prompt + ", no text, meme style");
```

### Canvas — 经典 Meme 合成

```javascript
// canvas-render.js 中的核心逻辑
ctx.font = 'bold 56px Impact';
ctx.strokeStyle = "#000";
ctx.lineWidth = 6;
ctx.strokeText("TOP TEXT", x, y);    // 黑色描边
ctx.fillStyle = "#FFF";
ctx.fillText("TOP TEXT", x, y);      // 白色填充
```

## 📁 文件结构

```
meme-factory/
├── index.html              # 主页面
├── css/
│   └── style.css           # 暗色渐变主题
├── js/
│   ├── zai-utils.js        # Z.ai API 封装
│   ├── meme-engine.js      # GLM-5 文案 + CogView-4 背景
│   ├── canvas-render.js    # Canvas 合成引擎 (4 种样式)
│   └── app.js              # 主逻辑
├── prompts/
│   └── meme-gen.txt        # Meme 文案生成 Prompt
├── mock/
│   └── data.js             # 离线演示数据
├── .env.example
├── README.md
└── LICENSE
```

## 🎨 内置 4 种样式

| 样式 | 特点 |
|------|------|
| **经典白字** | Impact 字体 + 黑色描边, 最传统的 meme look |
| **暗黑模式** | 红色字 + 半透明黑底, 适合恐怖/暗黑系 |
| **可爱粉色** | Comic Sans + 粉色 + 白描边, 软萌风 |
| **极简黑字** | Helvetica + 白底黑字, 文艺高级感 |

## 🎯 扩展建议

### 🟢 简单 (10 分钟)

- **新增灵感按钮**: 在 `index.html` 的 `inspo-row` 里加一个 `<button>`
- **修改 Prompt**: 编辑 `prompts/meme-gen.txt` 让文案风格更贴近你的审美
- **新增样式预设**: 在 `canvas-render.js` 的 `STYLES` 对象里加一个

### 🟡 中等 (30 分钟)

- **图片滤镜**: 在 Canvas 渲染前加 `ctx.filter = "contrast(1.2) saturate(1.3)"` 等滤镜
- **表情包贴纸**: 加一个贴纸层，让用户在 meme 上叠加 emoji 或小图标
- **历史画廊**: 用 `localStorage` 保存生成过的 meme 缩略图

### 🔴 进阶 (1 小时)

- **自定义背景上传**: 让用户上传自己的图片作为 meme 背景
- **GIF Meme**: 用多帧 Canvas 动画生成 GIF 格式的动态 meme
- **批量生成**: 一次输入生成 3 个不同风格的 meme 供选择

## 💡 TRAE 使用技巧

```
// 在 TRAE SOLO mode 中试试:
"给 STYLES 对象加一个 neon 霓虹灯样式，用 cyan 发光效果"
"给 meme 下方加一个水印，显示 'Made with Z.ai'"
"让用户可以拖动文字位置"
```

## License

MIT

---

*Built for the "Build with TRAE & Z.ai @ San Diego" Hackathon*
*GLM-5 (文案) + CogView-4 (背景) + Canvas API (合成) · Zero dependencies*

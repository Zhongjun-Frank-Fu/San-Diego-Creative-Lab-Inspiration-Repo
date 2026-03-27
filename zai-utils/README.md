# ⚡ zai-utils

> Z.ai API 全能力封装 · 零外部依赖 · 浏览器 + Node 双端可用

**为 "Build with TRAE & Z.ai" Hackathon 设计的共享工具层。** 封装了 Z.ai 平台全部 5 种核心 API，每个函数都可独立使用，带完整的错误处理和 TypeScript 友好的 JSDoc 注释。

## 能力一览

| 模块 | API | 用途 | 示例 |
|------|-----|------|------|
| `chat.js` | GLM-5 | 文本对话（流式/非流式） | 翻译、写作、分析 |
| `image.js` | CogView-4 | 文字生成图片 | 配图、meme 背景、封面 |
| `vision.js` | GLM-4.6V | 图片理解 | 看图说话、OCR、场景描述 |
| `embed.js` | Embeddings | 文本向量化 + 相似度 | 语义搜索、推荐、聚类 |
| `tools.js` | Tool Calling | 函数调用/结构化输出 | 需求拆解、数据提取 |

## 🚀 3 步开始

### 1. 获取 API Key

前往 [Z.ai 开放平台](https://open.z.ai/) 注册账号 → 创建 API Key。

### 2. 配置

**纯 HTML 项目**（Case 01, 02）：
```html
<script type="module">
  import { setApiKey, chatComplete } from "./zai-utils/index.js";
  setApiKey("your-key-here");
</script>
```

**React/Vite 项目**（Case 03, 04, 05）：
```bash
cp .env.example .env
# 编辑 .env，填入: VITE_ZAI_API_KEY=your-key-here
```

**Node.js 脚本**：
```bash
ZAI_API_KEY=your-key node examples/test-node.mjs
```

### 3. 调用

```javascript
import { chatComplete, generateImage } from "./zai-utils/index.js";

// 文本对话
const { text } = await chatComplete("你好");

// 生成图片
const { url } = await generateImage("一只在月球上喝咖啡的宇航员");
```

## 📖 API 参考

### chatComplete(prompt, options?)

非流式 Chat，一次性返回完整回复。

```javascript
const { text } = await chatComplete("翻译成日语: 你好世界", {
  system: "你是一个专业翻译",
  temperature: 0.3,
});
// text: "こんにちは世界"
```

### chatStream(prompt, options)

流式 Chat，逐 token 回调（打字机效果）。

```javascript
const output = document.getElementById("output");
await chatStream("写一首诗", {
  onChunk: (token) => { output.textContent += token; },
  onDone: (fullText) => { console.log("完成", fullText.length, "字"); },
});
```

### generateImage(prompt, options?)

CogView-4 文字生成图片。

```javascript
import { generateImage, IMAGE_SIZES } from "./zai-utils/index.js";

const { url } = await generateImage("赛博朋克风格的东京街头", {
  size: IMAGE_SIZES.WIDE, // 1536x1024
});
document.getElementById("img").src = url;
```

可选尺寸: `SQUARE` (1024×1024), `PORTRAIT` (768×1344), `LANDSCAPE` (1344×768), `WIDE` (1536×1024), `TALL` (1024×1536)

### describeImage(image, question, options?)

GLM-4.6V 图片理解。

```javascript
import { describeImage, fileToBase64, compressImage } from "./zai-utils/index.js";

// 从文件上传
const base64 = await compressImage(file); // 自动压缩
const { text } = await describeImage(base64, "这张图里有什么动物？");

// 从 URL
const { text } = await describeImage("https://example.com/cat.jpg", "描述这张图");
```

### getEmbedding / getEmbeddings / cosineSim / semanticRank

文本向量化 + 语义搜索。

```javascript
import { getEmbeddings, cosineSim, semanticRank } from "./zai-utils/index.js";

// 直接比较
const { vectors } = await getEmbeddings(["苹果", "橙子", "电脑"]);
cosineSim(vectors[0], vectors[1]); // ~0.75 (都是水果)
cosineSim(vectors[0], vectors[2]); // ~0.25 (不相关)

// 语义排序
const ranked = await semanticRank("水果", [
  { text: "苹果", id: 1 },
  { text: "电脑", id: 2 },
  { text: "香蕉", id: 3 },
]);
// ranked[0].item.id === 1 或 3 (水果排前面)
```

### chatWithTools / chatWithToolsAuto / defineTool

GLM-5 Tool Calling / Function Calling。

```javascript
import { chatWithTools, chatWithToolsAuto, defineTool } from "./zai-utils/index.js";

// 定义 Tool
const weatherTool = defineTool("get_weather", "查询天气", {
  type: "object",
  properties: {
    city: { type: "string", description: "城市名" },
  },
  required: ["city"],
});

// 手动处理
const { toolCalls } = await chatWithTools("圣地亚哥天气怎么样", {
  tools: [weatherTool],
});
// toolCalls[0].function.name === "get_weather"
// toolCalls[0].function.arguments === { city: "圣地亚哥" }

// 自动执行
const result = await chatWithToolsAuto("圣地亚哥天气怎么样", {
  tools: [weatherTool],
  handlers: {
    get_weather: async ({ city }) => ({ temp: "22°C", condition: "晴" }),
  },
});
// result.text === "圣地亚哥现在22°C，晴天..."
```

## 🎯 在 Hackathon 案例中的使用

| 案例 | 用到的模块 |
|------|-----------|
| 01 Vibe 翻译器 | `chatStream` + `generateImage` |
| 02 Meme 工厂 | `chatComplete` (JSON输出) + `generateImage` |
| 03 闪卡生成器 | `chatComplete` + `generateImage` + `getEmbeddings` + `semanticRank` |
| 04 看图讲故事 | `describeImage` + `chatComplete` + `generateImage` |
| 05 原型构建器 | `chatWithTools` + `generateImage` |

## 🔧 高级配置

```javascript
import { setApiKey, setBaseUrl, setUseMock } from "./zai-utils/index.js";

// 自定义 endpoint (一般不需要)
setBaseUrl("https://your-proxy.com/api/paas/v4");

// Mock 模式 (离线 demo)
setUseMock(true);
```

## 📁 文件结构

```
zai-utils/
├── index.js          # 统一入口 (re-export 所有模块)
├── config.js         # API Key / URL / 模型名管理
├── chat.js           # GLM-5 Chat (流式 + 非流式)
├── image.js          # CogView-4 图片生成
├── vision.js         # GLM-4.6V 视觉理解
├── embed.js          # Embeddings + 相似度
├── tools.js          # Tool Calling
├── mock/
│   └── responses.js  # 预生成的 Mock 数据
├── examples/
│   ├── demo-all.html # 浏览器端全能力演示页
│   └── test-node.mjs # Node.js 测试脚本
└── README.md
```

## 设计原则

- **零依赖**: 纯 `fetch` API，不引入 axios / SDK，降低参与者理解成本
- **双端可用**: 浏览器 `<script type="module">` 和 Node 18+ 都能直接 import
- **OpenAI 兼容**: 请求格式与 OpenAI API 一致，参与者有 OpenAI 经验可无缝迁移
- **Mock 降级**: 每个 API 都有预生成的 mock 数据，断网也能跑 demo
- **JSDoc 完备**: 每个函数都有参数说明和 @example，IDE 悬浮提示友好

## License

MIT

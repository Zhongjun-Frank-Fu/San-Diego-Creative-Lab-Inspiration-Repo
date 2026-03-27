# 🧠 智能闪卡生成器

> 🏆 Build with TRAE & Z.ai Hackathon — 参考案例 03 (中级)

粘贴课堂笔记 → GLM-5 自动提取知识点 → 生成 Anki 风格翻转闪卡 → CogView-4 为每张卡片生成助记插图 → Embeddings 实现语义搜索。UCSD 学生的实用 AI 学习工具。

**3 个 Z.ai API 联合工作**: Chat (知识提取) + Image (助记图) + Embeddings (语义搜索)

## 🚀 3 步启动

### 1. 获取代码

```bash
git clone https://github.com/YOUR_USERNAME/smart-flashcards.git
cd smart-flashcards
```

### 2. 安装依赖 & 配置

```bash
npm install
cp .env.example .env
# 编辑 .env, 填入: VITE_ZAI_API_KEY=your-key-here
```

或者不用 `.env`，启动后在页面顶部输入框直接粘贴 Key。

### 3. 启动

```bash
npm run dev
```

浏览器自动打开 `http://localhost:3000`

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **TRAE AI** | IDE + SOLO mode 搭建 React 项目 |
| **Z.ai GLM-5** | 从笔记中提取结构化知识点 (JSON) |
| **Z.ai CogView-4** | 为每张卡片生成助记插图 |
| **Z.ai Embeddings** | 文本向量化 + 语义搜索 |
| **React 18 + Vite** | 前端框架 + 构建工具 |

## 📦 Z.ai API 使用详解

### 1. GLM-5 — 结构化知识提取

```javascript
// 输入: 一段课堂笔记
// 输出: JSON 数组, 每个元素 = 一张闪卡
const cards = await extractFlashcards(notes);
// cards = [
//   { question: "什么是过拟合？", answer: "...", keywords: ["过拟合", "正则化"] },
//   ...
// ]
```

关键 Prompt 设计: 要求 GLM-5 输出严格 JSON, 每张卡片包含 `question` / `answer` / `keywords` 三个字段。Prompt 位于 `src/prompts/extract.js`。

### 2. Embeddings — 语义搜索

```javascript
// 1) 生成所有卡片的 embedding 向量
const cardsWithVectors = await embedCards(cards);

// 2) 搜索时: 用户输入 → 计算查询向量 → 余弦相似度排序
const results = await searchCards("梯度下降", cardsWithVectors);
// results = [{ card: {...}, score: 0.85 }, ...]
```

这意味着搜索"优化算法"也能找到关于"梯度下降"的卡片，因为它们语义相近。

### 3. CogView-4 — 助记插图

```javascript
// 用卡片的 keywords 生成插图
const imageUrl = await generateCardImage(["过拟合", "正则化"]);
// 生成: 一张关于过拟合概念的教育插图
```

## ✨ 功能特性

- **3D 翻转卡片**: CSS `perspective` + `rotateY` 实现流畅翻转动画
- **键盘导航**: ← → 或 A D 键翻页，空格翻转
- **语义搜索**: 基于 Embeddings 的智能搜索，不只是关键词匹配
- **渐进式加载**: 知识提取 → 向量化 → 图片生成，每步完成即可交互
- **JSON 导出**: 一键导出 Anki 兼容格式
- **示例数据**: 内置 ML 学习笔记示例，点击"试试示例"即可体验

## 📁 文件结构

```
smart-flashcards/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── src/
│   ├── main.jsx                 # React 入口
│   ├── App.jsx                  # 主组件 (状态管理 + 流程编排)
│   ├── styles.css               # 全局样式 (暗色翡翠主题)
│   ├── api/
│   │   ├── config.js            # Z.ai API 配置
│   │   ├── zai-chat.js          # GLM-5 知识提取 + 流式 Chat
│   │   ├── zai-image.js         # CogView-4 助记图
│   │   └── zai-embed.js         # Embeddings + 余弦相似度 + 语义搜索
│   ├── components/
│   │   ├── NoteInput.jsx        # 笔记输入组件
│   │   ├── FlashCard.jsx        # 3D 翻转卡片
│   │   ├── CardDeck.jsx         # 卡片浏览器 (导航 + 进度)
│   │   └── SearchBar.jsx        # 语义搜索框
│   └── prompts/
│       └── extract.js           # 知识点提取 Prompt
├── mock/
│   └── data.js                  # 离线演示数据
└── LICENSE
```

## 🎯 扩展建议

### 🟢 简单 (10 分钟)

- **修改提取 Prompt**: 编辑 `src/prompts/extract.js`，让它针对特定学科优化
- **修改卡片配色**: 调整 `styles.css` 中的 `--accent` 变量

### 🟡 中等 (30 分钟)

- **间隔重复算法**: 加入 SM-2 或 Leitner Box 算法，追踪用户的记忆状态
- **PDF 上传解析**: 用 `pdf.js` 提取 PDF 文本，喂给 GLM-5
- **多套卡组管理**: 用 `localStorage` 保存多组卡片

### 🔴 进阶 (1 小时)

- **AI 辅导模式**: 点击卡片的"不懂"按钮 → GLM-5 流式解释这个知识点
- **知识图谱**: 用 Embeddings 计算卡片间的相似度，D3.js 可视化知识网络
- **协作模式**: 导出为 URL 分享链接，同学可以直接打开你的卡组

## 💡 TRAE 使用技巧

```
// SOLO mode 快速扩展:
"给 FlashCard 组件加一个「不会」按钮，点击后用 GLM-5 流式解释"
"加一个深色/浅色主题切换按钮"
"让卡片支持拖拽排序"
```

## License

MIT

---

*Built for the "Build with TRAE & Z.ai @ San Diego" Hackathon*
*GLM-5 (提取) + CogView-4 (助记图) + Embeddings (语义搜索) · React + Vite*

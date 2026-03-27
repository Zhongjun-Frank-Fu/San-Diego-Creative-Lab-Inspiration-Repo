# 🛠️ AI 功能原型构建器

> 🏆 Build with TRAE & Z.ai Hackathon — 参考案例 05 (挑战)

一句话描述你的 App → GLM-5 **Tool Calling** 自动拆解为 UI 组件 → 生成可运行的 React + Tailwind 原型 → iframe 实时预览 → 对话式迭代修改。

**核心亮点**: 这是一个"造工具的工具" — 用 AI 来构建 AI 应用的原型。

## 🚀 3 步启动

```bash
git clone https://github.com/YOUR_USERNAME/ai-prototype-builder.git
cd ai-prototype-builder
npm install
cp .env.example .env   # 填入 VITE_ZAI_API_KEY
npm run dev
```

## 🛠 技术栈

| 技术 | 用途 |
|------|------|
| **Z.ai GLM-5 Tool Calling** | 需求拆解 → 结构化组件计划 |
| **Z.ai CogView-4** | 生成 App Logo |
| **React 18 + Vite** | 构建器本身 |
| **Tailwind CDN** | 生成的原型使用 (iframe 内) |

## 📦 Tool Calling 核心机制

这是本项目最核心的技术点。我们定义了 3 个 Tool Schema，让 GLM-5 通过 function calling 输出结构化设计决策：

### 3 个 Tool 定义

```javascript
// 1. create_component — 创建 UI 组件
{ name: "create_component", parameters: {
    name: "WeightForm",           // PascalCase 组件名
    type: "form",                 // form | list | card | dashboard | hero | table | stats
    description: "记录猫咪体重",
    fields: [{ name, label, type }], // 仅 form 类型
}}

// 2. set_layout — 设定页面布局
{ name: "set_layout", parameters: {
    title: "猫咪追踪器",
    layout: "single-column",      // single-column | two-column | dashboard-grid | landing-page
    componentOrder: ["WeightForm", "WeightHistory"],
}}

// 3. set_theme — 设定配色
{ name: "set_theme", parameters: {
    primary: "emerald",           // Tailwind 色系名
    style: "minimal",             // minimal | playful | corporate | dark
}}
```

### 调用流程

```
用户: "做一个猫咪体重追踪器"
  ↓
GLM-5 (+ Tool Calling)
  ↓ 返回 tool_calls:
  ├── set_layout({ title: "猫咪体重追踪器", layout: "single-column" })
  ├── set_theme({ primary: "emerald", style: "minimal" })
  ├── create_component({ name: "WeightForm", type: "form", fields: [...] })
  ├── create_component({ name: "WeightHistory", type: "list", columns: [...] })
  └── create_component({ name: "WeightStats", type: "stats", stats: [...] })
  ↓
CodeGen 引擎 (本地, 不调用 API)
  ↓ 将组件计划 → Tailwind HTML
iframe 实时预览
```

## ✨ 功能特性

- **7 种组件模板**: form / list / card / dashboard / hero / table / stats
- **4 种布局**: 单列 / 双列 / 仪表板网格 / 落地页
- **4 种视觉风格**: minimal / playful / corporate / dark
- **实时预览**: iframe 沙盒渲染，支持新窗口打开
- **代码编辑**: 可直接编辑生成的 HTML，修改后预览即时更新
- **迭代对话**: "把颜色改成蓝色" "加一个统计面板" → 增量修改
- **Logo 生成**: CogView-4 自动生成 App 图标
- **一键下载**: 导出为独立 HTML 文件

## 📁 文件结构

```
ai-prototype-builder/
├── src/
│   ├── App.jsx                  # 主组件 (构建流程编排)
│   ├── api/config.js            # Z.ai 配置
│   ├── builder/
│   │   ├── tools-schema.js      # 3 个 Tool 定义 + System Prompt
│   │   ├── Planner.js           # GLM-5 Tool Calling 需求拆解
│   │   ├── CodeGen.js           # 组件计划 → HTML 代码生成
│   │   └── AssetGen.js          # CogView-4 Logo 生成
│   ├── templates/
│   │   └── index.js             # 7 种组件模板生成器
│   ├── preview/
│   │   ├── LivePreview.jsx      # iframe 沙盒预览
│   │   └── CodeEditor.jsx       # 代码编辑器
│   └── styles.css
├── mock/data.js
├── package.json
└── README.md
```

## 🎯 扩展建议

### 🟢 简单 (10 分钟)
- 新增组件模板 (在 `templates/index.js` 添加新的 generator)
- 修改 Tool Schema 支持更多字段类型

### 🟡 中等 (30 分钟)
- 加入 Tailwind 主题切换 (深色/浅色/多彩)
- 给每个组件加交互逻辑 (form 提交 → list 添加项)
- 接入 Chart.js 让 dashboard 组件真正能画图

### 🔴 进阶 (1 小时)
- 多页面路由: Tool Schema 增加 `create_page`
- 导出为 React 项目 (生成 package.json + 组件文件)
- 版本历史: 保存每次迭代，支持回退

## License

MIT

---

*GLM-5 Tool Calling (拆解) + CogView-4 (Logo) + Tailwind CDN (原型) · React + Vite*

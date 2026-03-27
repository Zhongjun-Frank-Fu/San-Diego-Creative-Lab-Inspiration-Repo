/**
 * builder/tools-schema.js — Tool Calling 函数定义
 *
 * 定义 GLM-5 可调用的 tools:
 *   1. create_component — 创建 UI 组件
 *   2. set_layout — 设定页面布局
 *   3. set_theme — 设定配色主题
 */

export const TOOLS = [
  {
    type: "function",
    function: {
      name: "create_component",
      description: "创建一个 UI 组件。每个独立的功能模块应对应一次调用。",
      parameters: {
        type: "object",
        properties: {
          name: {
            type: "string",
            description: "组件名称，PascalCase，如 TodoList、WeightChart",
          },
          type: {
            type: "string",
            enum: ["form", "list", "card", "dashboard", "hero", "table", "stats"],
            description: "组件类型: form=表单, list=列表, card=卡片, dashboard=仪表板, hero=首屏, table=数据表, stats=统计数字",
          },
          description: {
            type: "string",
            description: "组件功能描述，一句话",
          },
          fields: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string", description: "字段名" },
                label: { type: "string", description: "显示标签" },
                type: { type: "string", enum: ["text", "number", "date", "select", "textarea", "checkbox"], description: "输入类型" },
                options: { type: "array", items: { type: "string" }, description: "select 的选项列表" },
              },
              required: ["name", "label", "type"],
            },
            description: "表单字段列表 (仅 type=form 时使用)",
          },
          columns: {
            type: "array",
            items: { type: "string" },
            description: "列表/表格的列名 (type=list 或 table 时使用)",
          },
          stats: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                value: { type: "string" },
                icon: { type: "string" },
              },
            },
            description: "统计数字列表 (type=stats 时使用)",
          },
          content: {
            type: "object",
            properties: {
              title: { type: "string" },
              subtitle: { type: "string" },
              buttonText: { type: "string" },
            },
            description: "内容文本 (type=hero 或 card 时使用)",
          },
        },
        required: ["name", "type", "description"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "set_layout",
      description: "设定页面整体布局。只需调用一次。",
      parameters: {
        type: "object",
        properties: {
          title: {
            type: "string",
            description: "应用标题",
          },
          layout: {
            type: "string",
            enum: ["single-column", "two-column", "dashboard-grid", "landing-page"],
            description: "布局模式",
          },
          componentOrder: {
            type: "array",
            items: { type: "string" },
            description: "组件渲染顺序 (组件 name 列表)",
          },
        },
        required: ["title", "layout"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "set_theme",
      description: "设定应用的配色主题。只需调用一次。",
      parameters: {
        type: "object",
        properties: {
          primary: { type: "string", description: "主色 Tailwind 类名, 如 blue, emerald, rose" },
          style: { type: "string", enum: ["minimal", "playful", "corporate", "dark"], description: "视觉风格" },
        },
        required: ["primary"],
      },
    },
  },
];

export const PLANNER_SYSTEM = `你是一个资深 UI 架构师和产品设计师。用户会用自然语言描述一个 App 的功能需求，你需要：

1. 理解需求的核心功能
2. 调用 set_layout 设定页面布局和标题
3. 调用 set_theme 设定配色风格
4. 调用 create_component 创建所需的 UI 组件（每个功能模块一个组件）

规则：
- 一个 App 通常需要 2-5 个组件，不要超过 6 个
- 每个组件对应一个独立的功能（如输入表单、数据列表、统计面板）
- 表单组件必须定义 fields 字段
- 列表/表格组件必须定义 columns 字段
- 统计组件必须定义 stats 字段
- hero/card 组件必须定义 content 字段
- 组件命名用 PascalCase
- set_layout 的 componentOrder 决定组件在页面上的排列顺序

你必须通过 tool 调用来表达你的设计，不要用文字描述。`;

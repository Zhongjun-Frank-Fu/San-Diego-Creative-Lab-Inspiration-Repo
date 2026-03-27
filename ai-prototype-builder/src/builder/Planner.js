/**
 * builder/Planner.js — GLM-5 需求拆解器
 *
 * 自然语言 → Tool Calling → 结构化组件计划
 */
import { headers, url, ZaiError } from "../api/config.js";
import { TOOLS, PLANNER_SYSTEM } from "./tools-schema.js";

/**
 * 将自然语言需求拆解为组件计划
 *
 * @param {string} requirement - 用户描述 (如 "做一个猫咪体重追踪器")
 * @returns {Promise<{layout: object, theme: object, components: Array}>}
 */
export async function planApp(requirement) {
  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages: [
        { role: "system", content: PLANNER_SYSTEM },
        { role: "user", content: requirement },
      ],
      tools: TOOLS,
      tool_choice: "auto",
      temperature: 0.3,
      max_tokens: 4096,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`规划失败: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const message = data.choices?.[0]?.message;
  const toolCalls = message?.tool_calls || [];

  if (toolCalls.length === 0) {
    throw new ZaiError("GLM-5 未返回 tool 调用，请重试或换一个描述");
  }

  // 解析 tool calls 为结构化计划
  let layout = { title: "My App", layout: "single-column", componentOrder: [] };
  let theme = { primary: "blue", style: "minimal" };
  const components = [];

  for (const tc of toolCalls) {
    const name = tc.function.name;
    const args = safeParse(tc.function.arguments);

    switch (name) {
      case "set_layout":
        layout = { ...layout, ...args };
        break;
      case "set_theme":
        theme = { ...theme, ...args };
        break;
      case "create_component":
        components.push({
          id: `comp-${components.length}`,
          ...args,
        });
        break;
    }
  }

  // 如果没有显式设定 componentOrder，按创建顺序排列
  if (!layout.componentOrder?.length) {
    layout.componentOrder = components.map(c => c.name);
  }

  return { layout, theme, components, raw: data };
}

/**
 * 迭代修改 — 发送修改请求，返回新的 tool calls
 * @param {string} modification - 修改描述 (如 "把颜色改成蓝色")
 * @param {Array} previousMessages - 之前的对话历史
 */
export async function modifyPlan(modification, previousMessages) {
  const messages = [
    ...previousMessages,
    { role: "user", content: `请修改: ${modification}` },
  ];

  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages,
      tools: TOOLS,
      tool_choice: "auto",
      temperature: 0.3,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) throw new ZaiError(`修改失败: ${res.status}`, res.status);

  const data = await res.json();
  const toolCalls = data.choices?.[0]?.message?.tool_calls || [];
  const textReply = data.choices?.[0]?.message?.content || "";

  return { toolCalls, textReply, raw: data };
}

function safeParse(str) {
  try { return JSON.parse(str); } catch { return {}; }
}

/**
 * zai-utils/tools.js
 * Z.ai GLM-5 Tool Calling (Function Calling) 封装
 *
 * 支持:
 *   - 定义 tool schema → 发送请求 → 自动解析 tool_calls
 *   - 自动执行本地函数 (可选)
 *   - 多轮 tool 对话
 */

import { getConfig, buildUrl, MODELS } from "./config.js";
import { ZaiError } from "./chat.js";

// ─── 带 Tools 的 Chat ────────────────────────────────────

/**
 * 发送带 Tool 定义的 Chat 请求
 *
 * @param {string} prompt - 用户输入
 * @param {object} options
 * @param {Array} options.tools - Tool 定义数组 (OpenAI 格式)
 * @param {string} [options.system] - System Prompt
 * @param {string} [options.model] - 模型名
 * @param {string} [options.toolChoice="auto"] - "auto" | "none" | 指定 tool
 * @param {number} [options.temperature=0.3] - Tool 调用建议低温度
 * @returns {Promise<{text: string, toolCalls: Array, raw: object}>}
 *
 * @example
 * const tools = [{
 *   type: "function",
 *   function: {
 *     name: "create_component",
 *     description: "创建一个 UI 组件",
 *     parameters: {
 *       type: "object",
 *       properties: {
 *         name: { type: "string", description: "组件名称" },
 *         type: { type: "string", enum: ["form", "list", "card", "dashboard"] },
 *         props: { type: "object", description: "组件属性" },
 *       },
 *       required: ["name", "type"],
 *     },
 *   },
 * }];
 *
 * const { toolCalls } = await chatWithTools("做一个猫咪体重追踪器", { tools });
 * for (const call of toolCalls) {
 *   console.log(call.function.name, call.function.arguments);
 * }
 */
export async function chatWithTools(prompt, options = {}) {
  const config = getConfig();
  const {
    tools,
    system,
    model = MODELS.CHAT,
    toolChoice = "auto",
    temperature = 0.3,
    maxTokens = 4096,
    messages: customMessages,
  } = options;

  if (!tools || !tools.length) {
    throw new Error("chatWithTools requires options.tools array");
  }

  const messages = customMessages || [];
  if (!customMessages) {
    if (system) messages.push({ role: "system", content: system });
    messages.push({ role: "user", content: prompt });
  }

  const res = await fetch(buildUrl("/chat/completions"), {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      model,
      messages,
      tools,
      tool_choice: toolChoice,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Tool Calling API error: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const choice = data.choices?.[0]?.message;

  // 解析 tool_calls
  const toolCalls = (choice?.tool_calls || []).map((tc) => ({
    id: tc.id,
    function: {
      name: tc.function.name,
      arguments: _safeParse(tc.function.arguments),
      argumentsRaw: tc.function.arguments,
    },
  }));

  return {
    text: choice?.content || "",
    toolCalls,
    raw: data,
  };
}

// ─── 自动执行 Tool 调用 ──────────────────────────────────

/**
 * 带自动执行的 Tool Chat
 * 发送请求 → 如果有 tool_calls → 执行本地函数 → 将结果回传 → 获取最终回复
 *
 * @param {string} prompt
 * @param {object} options
 * @param {Array} options.tools - Tool 定义
 * @param {Object<string, Function>} options.handlers - 函数映射 { tool_name: async (args) => result }
 * @param {number} [options.maxRounds=3] - 最大 tool 调用轮次
 * @returns {Promise<{text: string, toolResults: Array, raw: object}>}
 *
 * @example
 * const result = await chatWithToolsAuto("今天圣地亚哥天气怎么样", {
 *   tools: [weatherTool],
 *   handlers: {
 *     get_weather: async ({ city }) => ({ temp: "72°F", condition: "sunny" }),
 *   },
 * });
 * console.log(result.text); // "圣地亚哥今天72°F, 晴天"
 */
export async function chatWithToolsAuto(prompt, options = {}) {
  const {
    handlers = {},
    maxRounds = 3,
    system,
    ...restOptions
  } = options;

  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({ role: "user", content: prompt });

  const allToolResults = [];

  for (let round = 0; round < maxRounds; round++) {
    const { text, toolCalls, raw } = await chatWithTools(prompt, {
      ...restOptions,
      messages,
    });

    // 无 tool 调用 = 最终回复
    if (!toolCalls.length) {
      return { text, toolResults: allToolResults, raw };
    }

    // 将 assistant 的 tool_calls 消息加入历史
    messages.push(raw.choices[0].message);

    // 执行每个 tool call
    for (const tc of toolCalls) {
      const handler = handlers[tc.function.name];
      let result;

      if (handler) {
        try {
          result = await handler(tc.function.arguments);
        } catch (err) {
          result = { error: err.message };
        }
      } else {
        result = { error: `No handler for tool: ${tc.function.name}` };
      }

      const resultStr = typeof result === "string" ? result : JSON.stringify(result);
      allToolResults.push({ name: tc.function.name, args: tc.function.arguments, result });

      // 将 tool 结果加入消息历史
      messages.push({
        role: "tool",
        tool_call_id: tc.id,
        content: resultStr,
      });
    }
  }

  // 超过最大轮次, 做最后一次普通 chat
  const finalResult = await chatWithTools(prompt, {
    ...restOptions,
    messages,
    toolChoice: "none", // 强制不再调用 tool
  });

  return {
    text: finalResult.text,
    toolResults: allToolResults,
    raw: finalResult.raw,
  };
}

// ─── 快捷 Tool Schema 构建器 ─────────────────────────────

/**
 * 快速构建一个 tool schema
 *
 * @param {string} name - 函数名
 * @param {string} description - 描述
 * @param {object} parameters - JSON Schema 格式的参数定义
 * @returns {object} OpenAI 格式的 tool 定义
 *
 * @example
 * const tool = defineTool("get_weather", "获取天气", {
 *   type: "object",
 *   properties: {
 *     city: { type: "string", description: "城市名" },
 *   },
 *   required: ["city"],
 * });
 */
export function defineTool(name, description, parameters) {
  return {
    type: "function",
    function: { name, description, parameters },
  };
}

// ─── 工具函数 ────────────────────────────────────────────

/** 安全解析 JSON, 失败返回原始字符串 */
function _safeParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return str;
  }
}

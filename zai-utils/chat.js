/**
 * zai-utils/chat.js
 * Z.ai GLM-5 Chat API 封装
 *
 * 支持:
 *   - 非流式调用 (一次性返回完整结果)
 *   - 流式调用 (逐 token 回调, 打字机效果)
 *   - 自定义 System Prompt
 *   - 多轮对话 (传入 messages 数组)
 */

import { getConfig, buildUrl, MODELS } from "./config.js";

// ─── 非流式 Chat ─────────────────────────────────────────

/**
 * 发送一次 Chat 请求, 返回完整回复文本
 *
 * @param {string} prompt - 用户输入
 * @param {object} options
 * @param {string} [options.system] - System Prompt
 * @param {string} [options.model] - 模型名称, 默认 glm-5
 * @param {number} [options.temperature=0.7] - 温度
 * @param {number} [options.maxTokens=2048] - 最大 token 数
 * @param {Array}  [options.messages] - 完整对话历史 (传入则忽略 prompt 和 system)
 * @returns {Promise<{text: string, usage: object, raw: object}>}
 *
 * @example
 * const result = await chatComplete("你好");
 * console.log(result.text);
 *
 * @example
 * const result = await chatComplete("翻译成古文", {
 *   system: "你是一个古文翻译大师，将所有输入翻译成文言文风格。"
 * });
 */
export async function chatComplete(prompt, options = {}) {
  const config = getConfig();
  const {
    system,
    model = MODELS.CHAT,
    temperature = 0.7,
    maxTokens = 2048,
    messages: customMessages,
  } = options;

  // 构建 messages
  const messages = customMessages || _buildMessages(prompt, system);

  const res = await fetch(buildUrl("/chat/completions"), {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: false,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Chat API error: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const choice = data.choices?.[0];

  return {
    text: choice?.message?.content || "",
    usage: data.usage || {},
    raw: data,
  };
}

// ─── 流式 Chat ───────────────────────────────────────────

/**
 * 流式 Chat, 逐 token 回调
 *
 * @param {string} prompt - 用户输入
 * @param {object} options
 * @param {function} options.onChunk - 每个 token 的回调 (chunk: string) => void
 * @param {function} [options.onDone] - 完成回调 (fullText: string) => void
 * @param {function} [options.onError] - 错误回调 (error: Error) => void
 * @param {string} [options.system] - System Prompt
 * @param {string} [options.model] - 模型名称
 * @param {number} [options.temperature=0.7]
 * @param {number} [options.maxTokens=2048]
 * @param {Array}  [options.messages] - 完整对话历史
 * @returns {Promise<string>} 完整回复文本
 *
 * @example
 * await chatStream("写一首诗", {
 *   onChunk: (token) => document.getElementById("output").textContent += token,
 *   onDone: (full) => console.log("完成:", full),
 * });
 */
export async function chatStream(prompt, options = {}) {
  const config = getConfig();
  const {
    onChunk,
    onDone,
    onError,
    system,
    model = MODELS.CHAT,
    temperature = 0.7,
    maxTokens = 2048,
    messages: customMessages,
  } = options;

  if (!onChunk) throw new Error("chatStream requires options.onChunk callback");

  const messages = customMessages || _buildMessages(prompt, system);

  let res;
  try {
    res = await fetch(buildUrl("/chat/completions"), {
      method: "POST",
      headers: config.headers,
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      }),
    });
  } catch (err) {
    onError?.(err);
    throw err;
  }

  if (!res.ok) {
    const err = new ZaiError(`Chat Stream error: ${res.status}`, res.status);
    onError?.(err);
    throw err;
  }

  // 解析 SSE 流
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let fullText = "";
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // 按行拆分 SSE
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; // 最后一行可能不完整, 留到下次

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data:")) continue;

        const data = trimmed.slice(5).trim();
        if (data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            onChunk(delta);
          }
        } catch {
          // 跳过无法解析的行
        }
      }
    }
  } catch (err) {
    onError?.(err);
    throw err;
  }

  onDone?.(fullText);
  return fullText;
}

// ─── 工具函数 ────────────────────────────────────────────

/** 构建 messages 数组 */
function _buildMessages(prompt, system) {
  const msgs = [];
  if (system) msgs.push({ role: "system", content: system });
  msgs.push({ role: "user", content: prompt });
  return msgs;
}

/** 自定义错误类 */
export class ZaiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ZaiError";
    this.status = status;
    this.data = data;
  }
}

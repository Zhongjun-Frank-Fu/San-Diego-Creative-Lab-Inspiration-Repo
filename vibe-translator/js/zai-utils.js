/**
 * zai-utils.js — Z.ai API 精简版 (Chat + Image)
 * 从 zai-utils 共享层提取, 适用于纯 HTML 项目
 */

// ═══════════════════════════════════════════════════════════
//  CONFIG
// ═══════════════════════════════════════════════════════════

const BASE_URL = "https://api.z.ai/api/paas/v4";
let _apiKey = "";

export function setApiKey(key) { _apiKey = key; }
export function hasApiKey() { return !!_apiKey; }

function _headers() {
  return {
    "Content-Type": "application/json",
    "Accept-Language": "en-US,en",
    Authorization: `Bearer ${_apiKey}`,
  };
}

class ZaiError extends Error {
  constructor(msg, status, data) {
    super(msg); this.name = "ZaiError"; this.status = status; this.data = data;
  }
}

// ═══════════════════════════════════════════════════════════
//  CHAT — GLM-5 (流式)
// ═══════════════════════════════════════════════════════════

/**
 * 流式 Chat — 逐 token 回调, 打字机效果
 * @param {string} prompt
 * @param {object} opts
 * @param {function} opts.onChunk - (token: string) => void
 * @param {function} [opts.onDone] - (fullText: string) => void
 * @param {string}   [opts.system] - System Prompt
 * @param {number}   [opts.temperature=0.7]
 * @returns {Promise<string>} 完整回复
 */
export async function chatStream(prompt, opts = {}) {
  const { onChunk, onDone, system, temperature = 0.7, maxTokens = 2048 } = opts;
  if (!onChunk) throw new Error("chatStream requires opts.onChunk");

  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({ role: "user", content: prompt });

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: _headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Chat error: ${res.status}`, res.status, err);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "", buf = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() || "";
    for (const line of lines) {
      const t = line.trim();
      if (!t || !t.startsWith("data:")) continue;
      const d = t.slice(5).trim();
      if (d === "[DONE]") continue;
      try {
        const delta = JSON.parse(d).choices?.[0]?.delta?.content;
        if (delta) { full += delta; onChunk(delta); }
      } catch {}
    }
  }
  onDone?.(full);
  return full;
}

/**
 * 非流式 Chat — 一次性返回
 */
export async function chatComplete(prompt, opts = {}) {
  const { system, temperature = 0.7, maxTokens = 2048 } = opts;
  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({ role: "user", content: prompt });

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: _headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: false,
    }),
  });

  if (!res.ok) throw new ZaiError(`Chat error: ${res.status}`, res.status);
  const data = await res.json();
  return { text: data.choices?.[0]?.message?.content || "", raw: data };
}

// ═══════════════════════════════════════════════════════════
//  IMAGE — CogView-4
// ═══════════════════════════════════════════════════════════

/**
 * 文字生成图片
 * @param {string} prompt - 图片描述 (中英文均可)
 * @param {object} [opts]
 * @param {string} [opts.size="1024x1024"]
 * @returns {Promise<{url: string}>}
 */
export async function generateImage(prompt, opts = {}) {
  const { size = "1024x1024" } = opts;

  const res = await fetch(`${BASE_URL}/images/generations`, {
    method: "POST",
    headers: _headers(),
    body: JSON.stringify({
      model: "cogView-4-250304",
      prompt,
      size,
    }),
  });

  if (!res.ok) throw new ZaiError(`Image error: ${res.status}`, res.status);
  const data = await res.json();
  const url = data.data?.[0]?.url;
  if (!url) throw new ZaiError("No image URL returned", 0, data);
  return { url };
}

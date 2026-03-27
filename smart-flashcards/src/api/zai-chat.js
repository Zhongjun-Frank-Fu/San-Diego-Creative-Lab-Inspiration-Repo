/**
 * api/zai-chat.js — GLM-5 知识点提取
 */
import { headers, url, ZaiError } from "./config.js";
import { EXTRACT_PROMPT } from "../prompts/extract.js";

/**
 * 从笔记文本提取知识点闪卡
 * @param {string} notes - 课堂笔记或学习材料
 * @returns {Promise<Array<{question: string, answer: string, keywords: string[]}>>}
 */
export async function extractFlashcards(notes) {
  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages: [
        { role: "system", content: EXTRACT_PROMPT },
        { role: "user", content: notes },
      ],
      temperature: 0.4,
      max_tokens: 4096,
      stream: false,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`提取失败: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || "";

  // 解析 JSON — 容错
  let cards;
  try {
    cards = JSON.parse(text.trim());
  } catch {
    const match = text.match(/\[[\s\S]*\]/);
    if (match) {
      cards = JSON.parse(match[0]);
    } else {
      throw new ZaiError("GLM-5 返回格式不正确，请重试");
    }
  }

  if (!Array.isArray(cards)) {
    throw new ZaiError("提取结果不是数组");
  }

  // 给每张卡片加 ID
  return cards.map((card, i) => ({
    id: `card-${Date.now()}-${i}`,
    question: card.question || card.q || "",
    answer: card.answer || card.a || "",
    keywords: card.keywords || card.tags || [],
    imageUrl: null,
    embedding: null,
  }));
}

/**
 * 流式 Chat — 用于后续扩展 (如 AI 解释某张卡片)
 */
export async function chatStream(prompt, system, onChunk) {
  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages: [
        ...(system ? [{ role: "system", content: system }] : []),
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1024,
      stream: true,
    }),
  });

  if (!res.ok) throw new ZaiError(`Chat 失败: ${res.status}`, res.status);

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
        if (delta) { full += delta; onChunk?.(delta, full); }
      } catch {}
    }
  }
  return full;
}

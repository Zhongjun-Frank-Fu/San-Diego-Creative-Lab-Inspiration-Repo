/**
 * api/zai-story.js — GLM-5 故事编写
 * Pipeline Step 2: 多张图片描述 → 编织连贯故事
 */
import { headers, url, ZaiError } from "./config.js";
import { NARRATE_PROMPT } from "../prompts/narrate.js";

/**
 * 根据图片描述生成故事 (流式)
 * @param {Array<{filename, description}>} descriptions - 图片描述数组
 * @param {object} opts
 * @param {string} [opts.style="温暖治愈"] - 故事风格
 * @param {function} opts.onChunk - 逐 token 回调
 * @param {function} [opts.onDone] - 完成回调
 * @returns {Promise<string>} 完整故事
 */
export async function generateStory(descriptions, opts = {}) {
  const { style = "温暖治愈", onChunk, onDone } = opts;

  // 拼接所有图片描述
  const descText = descriptions
    .map((d, i) => `【照片 ${i + 1}】${d.description}`)
    .join("\n\n");

  const userPrompt = `故事风格: ${style}\n\n以下是 ${descriptions.length} 张照片的描述，请根据它们编写一个连贯的故事:\n\n${descText}`;

  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages: [
        { role: "system", content: NARRATE_PROMPT },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.85,
      max_tokens: 3000,
      stream: true,
    }),
  });

  if (!res.ok) throw new ZaiError(`故事生成失败: ${res.status}`, res.status);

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

  onDone?.(full);
  return full;
}

/**
 * 从故事中提取封面描述 (非流式)
 * @param {string} story - 完整故事文本
 * @returns {Promise<string>} 英文图片生成 prompt
 */
export async function extractCoverPrompt(story) {
  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-5",
      messages: [
        {
          role: "system",
          content: "You are a visual art director. Given a story, extract the single most visually compelling scene and describe it in English as an image generation prompt. Output ONLY the prompt, nothing else. Focus on atmosphere, colors, lighting, and composition. Keep it under 60 words.",
        },
        { role: "user", content: `Story:\n${story.slice(0, 1500)}` },
      ],
      temperature: 0.7,
      max_tokens: 200,
    }),
  });

  if (!res.ok) throw new ZaiError(`封面 prompt 提取失败`, res.status);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

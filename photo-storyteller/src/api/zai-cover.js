/**
 * api/zai-cover.js — CogView-4 封面生成
 * Pipeline Step 3: 故事 → 提取核心场景 → 生成封面插图
 */
import { headers, url, ZaiError } from "./config.js";
import { extractCoverPrompt } from "./zai-story.js";

/**
 * 为故事生成封面
 * @param {string} story - 完整故事
 * @param {object} [opts]
 * @param {function} [opts.onPromptReady] - 封面 prompt 提取完成时回调
 * @returns {Promise<{coverUrl: string, coverPrompt: string}>}
 */
export async function generateCover(story, opts = {}) {
  // Step 1: 从故事中提取封面场景描述
  const coverPrompt = await extractCoverPrompt(story);
  opts.onPromptReady?.(coverPrompt);

  // Step 2: 生成图片
  const enhanced = `${coverPrompt}, illustrated storybook cover art style, warm lighting, cinematic composition, high quality, no text, no title, no words`;

  const res = await fetch(url("/images/generations"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "cogView-4-250304",
      prompt: enhanced,
      size: "1344x768",
    }),
  });

  if (!res.ok) throw new ZaiError(`封面生成失败: ${res.status}`, res.status);

  const data = await res.json();
  const coverUrl = data.data?.[0]?.url;
  if (!coverUrl) throw new ZaiError("未返回封面 URL");

  return { coverUrl, coverPrompt };
}

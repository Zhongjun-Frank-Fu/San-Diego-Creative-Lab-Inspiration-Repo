/**
 * api/zai-image.js — CogView-4 助记图生成
 */
import { headers, url, ZaiError } from "./config.js";

/**
 * 为一张闪卡生成助记插图
 * @param {string[]} keywords - 关键词数组
 * @returns {Promise<string>} 图片 URL
 */
export async function generateCardImage(keywords) {
  const kwStr = keywords.slice(0, 5).join(", ");
  const prompt = `Educational illustration about: ${kwStr}. Simple, clean, colorful, flat design style, no text, suitable as a study flashcard image, white background, centered composition`;

  const res = await fetch(url("/images/generations"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "cogView-4-250304",
      prompt,
      size: "1024x1024",
    }),
  });

  if (!res.ok) throw new ZaiError(`图片生成失败: ${res.status}`, res.status);

  const data = await res.json();
  const imageUrl = data.data?.[0]?.url;
  if (!imageUrl) throw new ZaiError("未返回图片 URL");
  return imageUrl;
}

/**
 * 批量为多张卡片生成图片 (依次调用, 带进度回调)
 * @param {Array} cards
 * @param {function} [onProgress] - (index, total) => void
 * @returns {Promise<Map<string, string>>} cardId → imageUrl
 */
export async function generateCardImages(cards, onProgress) {
  const results = new Map();

  for (let i = 0; i < cards.length; i++) {
    onProgress?.(i, cards.length);
    try {
      const imageUrl = await generateCardImage(cards[i].keywords);
      results.set(cards[i].id, imageUrl);
    } catch {
      // 单张失败不阻塞其他
      results.set(cards[i].id, null);
    }
  }

  onProgress?.(cards.length, cards.length);
  return results;
}

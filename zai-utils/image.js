/**
 * zai-utils/image.js
 * Z.ai CogView-4 图片生成 API 封装
 *
 * 支持:
 *   - 文本生成图片
 *   - 多种尺寸 (1024x1024, 768x1344, 1344x768 等)
 *   - 中英文 prompt 均可
 */

import { getConfig, buildUrl, MODELS } from "./config.js";
import { ZaiError } from "./chat.js";

// ─── 支持的尺寸 ──────────────────────────────────────────

export const IMAGE_SIZES = {
  SQUARE: "1024x1024",      // 正方形 (默认)
  PORTRAIT: "768x1344",     // 竖版
  LANDSCAPE: "1344x768",    // 横版
  WIDE: "1536x1024",        // 宽屏
  TALL: "1024x1536",        // 高版
};

// ─── 图片生成 ────────────────────────────────────────────

/**
 * 生成图片
 *
 * @param {string} prompt - 图片描述 (中英文均可)
 * @param {object} options
 * @param {string} [options.size="1024x1024"] - 图片尺寸
 * @param {string} [options.model] - 模型名, 默认 cogView-4-250304
 * @returns {Promise<{url: string, raw: object}>}
 *
 * @example
 * const { url } = await generateImage("一只在阳光下打盹的橘猫");
 * document.getElementById("img").src = url;
 *
 * @example
 * const { url } = await generateImage(
 *   "A futuristic cityscape at sunset",
 *   { size: IMAGE_SIZES.WIDE }
 * );
 */
export async function generateImage(prompt, options = {}) {
  const config = getConfig();
  const {
    size = IMAGE_SIZES.SQUARE,
    model = MODELS.IMAGE,
  } = options;

  const res = await fetch(buildUrl("/images/generations"), {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      model,
      prompt,
      size,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Image API error: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const url = data.data?.[0]?.url;

  if (!url) {
    throw new ZaiError("Image API returned no URL", 0, data);
  }

  return { url, raw: data };
}

/**
 * 生成图片并返回为 <img> 可用的完整 HTML
 * 便于直接插入 DOM
 *
 * @param {string} prompt
 * @param {object} options - 同 generateImage
 * @returns {Promise<string>} <img> HTML 标签
 */
export async function generateImageHTML(prompt, options = {}) {
  const { url } = await generateImage(prompt, options);
  const alt = prompt.slice(0, 100).replace(/"/g, "&quot;");
  return `<img src="${url}" alt="${alt}" style="max-width:100%;border-radius:8px;" loading="lazy" />`;
}

/**
 * api/zai-vision.js — GLM-4.6V 图片理解
 * Pipeline Step 1: 上传照片 → 描述每张图片内容
 */
import { headers, url, ZaiError } from "./config.js";
import { DESCRIBE_PROMPT } from "../prompts/describe.js";

/**
 * 描述单张图片
 * @param {string} base64 - base64 图片数据 (不含 data: 前缀)
 * @param {string} [question] - 自定义问题
 * @returns {Promise<string>} 描述文本
 */
export async function describeImage(base64, question) {
  const mediaType = detectMime(base64);

  const res = await fetch(url("/chat/completions"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "glm-4.6v",
      messages: [
        { role: "system", content: DESCRIBE_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: `data:${mediaType};base64,${base64}` },
            },
            { type: "text", text: question || "请详细描述这张照片的内容、场景、情绪和细节。" },
          ],
        },
      ],
      max_tokens: 512,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Vision 失败: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

/**
 * 批量描述多张图片 (依次调用)
 * @param {Array<{base64: string, filename: string}>} images
 * @param {function} [onProgress] - (index, total, desc) => void
 * @returns {Promise<Array<{filename, description}>>}
 */
export async function describeImages(images, onProgress) {
  const results = [];

  for (let i = 0; i < images.length; i++) {
    const { base64, filename } = images[i];
    const description = await describeImage(base64);
    results.push({ filename, description });
    onProgress?.(i + 1, images.length, description);
  }

  return results;
}

function detectMime(b64) {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("iVBOR")) return "image/png";
  if (b64.startsWith("R0lGO")) return "image/gif";
  if (b64.startsWith("UklGR")) return "image/webp";
  return "image/jpeg";
}

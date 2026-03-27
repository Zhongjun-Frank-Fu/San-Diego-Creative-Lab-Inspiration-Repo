/**
 * zai-utils/vision.js
 * Z.ai GLM-4.6V 多模态视觉理解 API 封装
 *
 * 支持:
 *   - base64 图片 + 文本问答
 *   - URL 图片 + 文本问答
 *   - 自动检测图片格式
 */

import { getConfig, buildUrl, MODELS } from "./config.js";
import { ZaiError } from "./chat.js";

// ─── 图片理解 ────────────────────────────────────────────

/**
 * 发送图片给 GLM-4.6V, 返回理解结果
 *
 * @param {string} image - base64 编码的图片数据, 或图片 URL
 * @param {string} question - 关于图片的问题
 * @param {object} options
 * @param {string} [options.model] - 模型名称, 默认 glm-4.6v
 * @param {string} [options.system] - System Prompt
 * @param {number} [options.maxTokens=1024]
 * @returns {Promise<{text: string, raw: object}>}
 *
 * @example
 * // 使用 base64
 * const base64 = await fileToBase64(file);
 * const { text } = await describeImage(base64, "描述这张图片的内容");
 *
 * @example
 * // 使用 URL
 * const { text } = await describeImage(
 *   "https://example.com/photo.jpg",
 *   "What objects are in this image?"
 * );
 */
export async function describeImage(image, question, options = {}) {
  const config = getConfig();
  const {
    model = MODELS.VISION,
    system,
    maxTokens = 1024,
  } = options;

  // 判断是 URL 还是 base64
  const imageContent = _buildImageContent(image);

  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push({
    role: "user",
    content: [
      imageContent,
      { type: "text", text: question },
    ],
  });

  const res = await fetch(buildUrl("/chat/completions"), {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Vision API error: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  return {
    text: data.choices?.[0]?.message?.content || "",
    raw: data,
  };
}

/**
 * 批量描述多张图片 (依次调用)
 *
 * @param {Array<{image: string, question: string}>} items
 * @param {object} options - 同 describeImage
 * @param {function} [options.onProgress] - (index, total, text) => void
 * @returns {Promise<string[]>} 描述文本数组
 *
 * @example
 * const descriptions = await describeImages([
 *   { image: base64_1, question: "描述这张图" },
 *   { image: base64_2, question: "描述这张图" },
 * ], { onProgress: (i, n) => console.log(`${i+1}/${n}`) });
 */
export async function describeImages(items, options = {}) {
  const { onProgress, ...restOptions } = options;
  const results = [];

  for (let i = 0; i < items.length; i++) {
    const { image, question } = items[i];
    const { text } = await describeImage(image, question, restOptions);
    results.push(text);
    onProgress?.(i, items.length, text);
  }

  return results;
}

// ─── 工具函数 ────────────────────────────────────────────

/** 构建图片 content 对象 */
function _buildImageContent(image) {
  // URL 格式
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return {
      type: "image_url",
      image_url: { url: image },
    };
  }

  // base64 格式 — 自动检测 MIME 类型
  let base64Data = image;
  let mediaType = "image/jpeg"; // 默认

  if (image.startsWith("data:")) {
    // 已有 data URI 前缀
    const match = image.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      mediaType = match[1];
      base64Data = match[2];
    }
  } else {
    // 从 base64 头部字节推断格式
    mediaType = _detectMimeFromBase64(image);
  }

  return {
    type: "image_url",
    image_url: {
      url: `data:${mediaType};base64,${base64Data}`,
    },
  };
}

/** 从 base64 头部推断 MIME 类型 */
function _detectMimeFromBase64(b64) {
  const header = b64.slice(0, 8);
  if (header.startsWith("/9j/")) return "image/jpeg";
  if (header.startsWith("iVBOR")) return "image/png";
  if (header.startsWith("R0lGO")) return "image/gif";
  if (header.startsWith("UklGR")) return "image/webp";
  return "image/jpeg";
}

/**
 * 将 File 对象转换为 base64
 * (浏览器端工具函数)
 *
 * @param {File} file
 * @returns {Promise<string>} base64 字符串 (不含 data: 前缀)
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      // 去掉 data:image/xxx;base64, 前缀
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * 压缩图片到指定最大宽度
 * (浏览器端, 降低 API 传输体积)
 *
 * @param {File} file
 * @param {number} [maxWidth=1024]
 * @param {number} [quality=0.8]
 * @returns {Promise<string>} 压缩后的 base64
 */
export function compressImage(file, maxWidth = 1024, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      let { width, height } = img;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve(dataUrl.split(",")[1]);
    };
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = url;
  });
}

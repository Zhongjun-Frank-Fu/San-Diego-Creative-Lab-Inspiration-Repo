/**
 * meme-engine.js — Meme 生成引擎
 *
 * 1) GLM-5 生成 meme 文案 (JSON: top/bottom/image_prompt)
 * 2) CogView-4 生成背景图
 */

import { chatComplete, generateImage } from "./zai-utils.js";

let _systemPrompt = null;

/** 加载 meme 生成 prompt (带缓存) */
async function getSystemPrompt() {
  if (_systemPrompt) return _systemPrompt;
  const res = await fetch("prompts/meme-gen.txt");
  if (!res.ok) throw new Error("加载 prompt 失败");
  _systemPrompt = await res.text();
  return _systemPrompt;
}

/**
 * 生成 meme 文案
 *
 * @param {string} topic - 用户输入的话题/心情
 * @returns {Promise<{top: string, bottom: string, imagePrompt: string, mood: string}>}
 */
export async function generateMemeText(topic) {
  const system = await getSystemPrompt();

  const { text } = await chatComplete(topic, {
    system,
    temperature: 0.9, // 高创意
    maxTokens: 512,
  });

  // 解析 JSON — 容错处理
  let parsed;
  try {
    // 尝试直接解析
    parsed = JSON.parse(text.trim());
  } catch {
    // 可能被 markdown 包裹
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]);
    } else {
      throw new Error("GLM-5 返回的格式不正确，请重试");
    }
  }

  return {
    top: parsed.top || "",
    bottom: parsed.bottom || "",
    imagePrompt: parsed.image_prompt || parsed.imagePrompt || "",
    mood: parsed.mood || "funny",
  };
}

/**
 * 生成 meme 背景图
 *
 * @param {string} imagePrompt - 英文图片描述
 * @returns {Promise<string>} 图片 URL
 */
export async function generateMemeBackground(imagePrompt) {
  // 追加质量修饰词
  const enhanced = `${imagePrompt}, high quality, vivid colors, no text, no words, no letters, meme template style`;
  const { url } = await generateImage(enhanced, { size: "1024x1024" });
  return url;
}

/**
 * 一站式生成完整 meme 数据
 *
 * @param {string} topic
 * @param {object} callbacks
 * @param {function} [callbacks.onText] - 文案生成完成
 * @param {function} [callbacks.onImage] - 背景图生成完成
 * @returns {Promise<{top, bottom, imagePrompt, mood, imageUrl}>}
 */
export async function generateFullMeme(topic, callbacks = {}) {
  // Step 1: 生成文案
  const memeText = await generateMemeText(topic);
  callbacks.onText?.(memeText);

  // Step 2: 生成背景图
  const imageUrl = await generateMemeBackground(memeText.imagePrompt);
  callbacks.onImage?.(imageUrl);

  return { ...memeText, imageUrl };
}

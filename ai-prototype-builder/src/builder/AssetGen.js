/**
 * builder/AssetGen.js — CogView-4 资产生成
 */
import { headers, url, ZaiError } from "../api/config.js";

/**
 * 生成 App Logo
 * @param {string} appTitle
 * @param {string} [primaryColor]
 * @returns {Promise<string>} 图片 URL
 */
export async function generateLogo(appTitle, primaryColor = "blue") {
  const prompt = `Minimal flat logo icon for an app called "${appTitle}", ${primaryColor} color scheme, simple geometric shape, white background, centered, app icon style, no text, clean design`;

  const res = await fetch(url("/images/generations"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "cogView-4-250304",
      prompt,
      size: "1024x1024",
    }),
  });

  if (!res.ok) throw new ZaiError(`Logo 生成失败: ${res.status}`, res.status);
  const data = await res.json();
  return data.data?.[0]?.url || "";
}

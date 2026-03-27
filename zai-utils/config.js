/**
 * zai-utils/config.js
 * Z.ai API 配置管理
 *
 * 使用方式:
 *   浏览器端: 在 HTML 中 <script> 引入, 或在 .env 中设置 VITE_ZAI_API_KEY
 *   Node 端:  设置环境变量 ZAI_API_KEY, 或直接调用 setApiKey()
 */

// ─── 默认值 ──────────────────────────────────────────────
const DEFAULT_BASE_URL = "https://api.z.ai/api/paas/v4";
const DEFAULT_MODEL_CHAT = "glm-5";
const DEFAULT_MODEL_VISION = "glm-4.6v";
const DEFAULT_MODEL_IMAGE = "cogView-4-250304";
const DEFAULT_MODEL_EMBED = "embedding-3";

// ─── 内部状态 ────────────────────────────────────────────
let _apiKey = "";
let _baseUrl = DEFAULT_BASE_URL;
let _useMock = false;

// ─── 自动检测 API Key ────────────────────────────────────
function _detectApiKey() {
  // 1. Vite 环境变量 (React/Vue 项目)
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_ZAI_API_KEY) {
    return import.meta.env.VITE_ZAI_API_KEY;
  }
  // 2. Node 环境变量
  if (typeof process !== "undefined" && process.env?.ZAI_API_KEY) {
    return process.env.ZAI_API_KEY;
  }
  // 3. 全局变量 (纯 HTML 页面可用 window.__ZAI_API_KEY__)
  if (typeof window !== "undefined" && window.__ZAI_API_KEY__) {
    return window.__ZAI_API_KEY__;
  }
  return "";
}

// ─── 公共 API ────────────────────────────────────────────

/** 手动设置 API Key */
export function setApiKey(key) {
  _apiKey = key;
}

/** 手动设置 Base URL (一般不需要) */
export function setBaseUrl(url) {
  _baseUrl = url.replace(/\/+$/, ""); // 去尾部斜杠
}

/** 开启/关闭 Mock 模式 */
export function setUseMock(val) {
  _useMock = !!val;
}

/** 获取当前配置 */
export function getConfig() {
  const key = _apiKey || _detectApiKey();
  return {
    apiKey: key,
    baseUrl: _baseUrl,
    useMock: _useMock,
    headers: {
      "Content-Type": "application/json",
      "Accept-Language": "en-US,en",
      Authorization: `Bearer ${key}`,
    },
    models: {
      chat: DEFAULT_MODEL_CHAT,
      vision: DEFAULT_MODEL_VISION,
      image: DEFAULT_MODEL_IMAGE,
      embed: DEFAULT_MODEL_EMBED,
    },
  };
}

/** 检查 API Key 是否已配置 */
export function hasApiKey() {
  return !!(_apiKey || _detectApiKey());
}

/** 构建完整 API URL */
export function buildUrl(path) {
  return `${_baseUrl}${path.startsWith("/") ? path : "/" + path}`;
}

// ─── 导出默认模型名 ─────────────────────────────────────
export const MODELS = {
  CHAT: DEFAULT_MODEL_CHAT,
  VISION: DEFAULT_MODEL_VISION,
  IMAGE: DEFAULT_MODEL_IMAGE,
  EMBED: DEFAULT_MODEL_EMBED,
};

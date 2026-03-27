/**
 * api/config.js — Z.ai API 配置
 */
const BASE_URL = "https://api.z.ai/api/paas/v4";

let _apiKey = import.meta.env.VITE_ZAI_API_KEY || "";

export function setApiKey(key) { _apiKey = key; }
export function getApiKey() { return _apiKey; }
export function hasApiKey() { return !!_apiKey; }

export function headers() {
  return {
    "Content-Type": "application/json",
    "Accept-Language": "en-US,en",
    Authorization: `Bearer ${_apiKey}`,
  };
}

export function url(path) {
  return `${BASE_URL}${path.startsWith("/") ? path : "/" + path}`;
}

export class ZaiError extends Error {
  constructor(msg, status, data) {
    super(msg); this.name = "ZaiError"; this.status = status; this.data = data;
  }
}

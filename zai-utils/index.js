/**
 * zai-utils — Z.ai API 工具包
 *
 * Hackathon 用的 Z.ai 全能力封装, 零外部依赖, 浏览器 + Node 双端可用。
 *
 * @example
 * import { chatComplete, generateImage, setApiKey } from "./zai-utils/index.js";
 *
 * setApiKey("your-key");
 * const { text } = await chatComplete("你好");
 * const { url } = await generateImage("一只猫");
 */

// ─── 配置 ────────────────────────────────────────────────
export {
  setApiKey,
  setBaseUrl,
  setUseMock,
  getConfig,
  hasApiKey,
  buildUrl,
  MODELS,
} from "./config.js";

// ─── Chat (GLM-5) ───────────────────────────────────────
export {
  chatComplete,
  chatStream,
  ZaiError,
} from "./chat.js";

// ─── 图片生成 (CogView-4) ──────────────────────────────
export {
  generateImage,
  generateImageHTML,
  IMAGE_SIZES,
} from "./image.js";

// ─── 视觉理解 (GLM-4.6V) ───────────────────────────────
export {
  describeImage,
  describeImages,
  fileToBase64,
  compressImage,
} from "./vision.js";

// ─── Embeddings ─────────────────────────────────────────
export {
  getEmbedding,
  getEmbeddings,
  cosineSim,
  semanticRank,
} from "./embed.js";

// ─── Tool Calling ───────────────────────────────────────
export {
  chatWithTools,
  chatWithToolsAuto,
  defineTool,
} from "./tools.js";

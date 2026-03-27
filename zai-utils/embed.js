/**
 * zai-utils/embed.js
 * Z.ai Text Embeddings API 封装
 *
 * 支持:
 *   - 单文本向量化
 *   - 批量向量化
 *   - 余弦相似度计算
 *   - 语义排序 (按相似度对候选项排序)
 */

import { getConfig, buildUrl, MODELS } from "./config.js";
import { ZaiError } from "./chat.js";

// ─── 获取 Embedding ──────────────────────────────────────

/**
 * 获取单个文本的 embedding 向量
 *
 * @param {string} text - 输入文本
 * @param {object} options
 * @param {string} [options.model] - 模型名
 * @returns {Promise<{vector: number[], raw: object}>}
 *
 * @example
 * const { vector } = await getEmbedding("机器学习");
 * console.log(vector.length); // e.g. 2048
 */
export async function getEmbedding(text, options = {}) {
  const config = getConfig();
  const { model = MODELS.EMBED } = options;

  const res = await fetch(buildUrl("/embeddings"), {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      model,
      input: text,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Embedding API error: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const vector = data.data?.[0]?.embedding;

  if (!vector) {
    throw new ZaiError("Embedding API returned no vector", 0, data);
  }

  return { vector, raw: data };
}

/**
 * 批量获取 embeddings
 *
 * @param {string[]} texts - 文本数组
 * @param {object} options
 * @returns {Promise<{vectors: number[][], raw: object}>}
 *
 * @example
 * const { vectors } = await getEmbeddings(["猫", "狗", "汽车"]);
 * console.log(cosineSim(vectors[0], vectors[1])); // 高相似度
 * console.log(cosineSim(vectors[0], vectors[2])); // 低相似度
 */
export async function getEmbeddings(texts, options = {}) {
  const config = getConfig();
  const { model = MODELS.EMBED } = options;

  const res = await fetch(buildUrl("/embeddings"), {
    method: "POST",
    headers: config.headers,
    body: JSON.stringify({
      model,
      input: texts,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ZaiError(`Embedding batch error: ${res.status}`, res.status, err);
  }

  const data = await res.json();
  const vectors = (data.data || [])
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);

  return { vectors, raw: data };
}

// ─── 相似度计算 ──────────────────────────────────────────

/**
 * 计算两个向量的余弦相似度
 *
 * @param {number[]} a
 * @param {number[]} b
 * @returns {number} -1 到 1 之间, 1 = 完全相同
 *
 * @example
 * const sim = cosineSim(vecA, vecB);
 * console.log(`相似度: ${(sim * 100).toFixed(1)}%`);
 */
export function cosineSim(a, b) {
  if (a.length !== b.length) {
    throw new Error(`Vector dimension mismatch: ${a.length} vs ${b.length}`);
  }
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * 按语义相似度对候选项排序
 *
 * @param {string} query - 查询文本
 * @param {Array<{text: string, [key: string]: any}>} candidates - 候选项
 * @param {object} options
 * @returns {Promise<Array<{item: object, score: number}>>} 按相似度降序
 *
 * @example
 * const cards = [
 *   { text: "光合作用是植物...", id: 1 },
 *   { text: "牛顿第三定律...", id: 2 },
 * ];
 * const ranked = await semanticRank("植物如何获取能量", cards);
 * // ranked[0].item.id === 1, ranked[0].score ≈ 0.85
 */
export async function semanticRank(query, candidates, options = {}) {
  const allTexts = [query, ...candidates.map((c) => c.text)];
  const { vectors } = await getEmbeddings(allTexts, options);

  const queryVec = vectors[0];
  const results = candidates.map((item, i) => ({
    item,
    score: cosineSim(queryVec, vectors[i + 1]),
  }));

  results.sort((a, b) => b.score - a.score);
  return results;
}

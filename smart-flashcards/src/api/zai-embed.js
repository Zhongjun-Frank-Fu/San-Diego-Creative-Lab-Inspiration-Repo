/**
 * api/zai-embed.js — Embeddings 语义搜索
 */
import { headers, url, ZaiError } from "./config.js";

/**
 * 获取批量文本的 embedding 向量
 * @param {string[]} texts
 * @returns {Promise<number[][]>}
 */
export async function getEmbeddings(texts) {
  const res = await fetch(url("/embeddings"), {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      model: "embedding-3",
      input: texts,
    }),
  });

  if (!res.ok) throw new ZaiError(`Embedding 失败: ${res.status}`, res.status);

  const data = await res.json();
  return (data.data || [])
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);
}

/**
 * 获取单个文本的 embedding
 */
export async function getEmbedding(text) {
  const vectors = await getEmbeddings([text]);
  return vectors[0];
}

/**
 * 余弦相似度
 */
export function cosineSim(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const d = Math.sqrt(na) * Math.sqrt(nb);
  return d === 0 ? 0 : dot / d;
}

/**
 * 为所有卡片生成 embeddings (用 question + answer 拼接)
 * @param {Array} cards
 * @returns {Promise<Array>} 带 embedding 字段的卡片数组
 */
export async function embedCards(cards) {
  const texts = cards.map(c => `${c.question} ${c.answer}`);
  const vectors = await getEmbeddings(texts);
  return cards.map((c, i) => ({ ...c, embedding: vectors[i] }));
}

/**
 * 语义搜索 — 按相似度对卡片排序
 * @param {string} query - 搜索词
 * @param {Array} cards - 带 embedding 的卡片
 * @returns {Promise<Array<{card, score}>>}
 */
export async function searchCards(query, cards) {
  const queryVec = await getEmbedding(query);

  const scored = cards
    .filter(c => c.embedding)
    .map(card => ({
      card,
      score: cosineSim(queryVec, card.embedding),
    }))
    .sort((a, b) => b.score - a.score);

  return scored;
}

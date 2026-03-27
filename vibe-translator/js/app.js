/**
 * app.js — Vibe 翻译器主逻辑
 *
 * 流程: 选风格 → 输入文本 → 点击翻译 →
 *        1) GLM-5 流式输出翻译结果 (打字机效果)
 *        2) CogView-4 根据结果生成配图
 */

import { setApiKey, hasApiKey, chatStream, generateImage } from "./zai-utils.js";

// ═══════════════════════════════════════════════════════════
//  风格定义
// ═══════════════════════════════════════════════════════════

const VIBES = [
  { id: "formal",      label: "💼 正式商务",   file: "prompts/formal.txt" },
  { id: "genz",        label: "🔥 Z世代",      file: "prompts/genz.txt" },
  { id: "classical",   label: "📜 古风文言",   file: "prompts/classical.txt" },
  { id: "pirate",      label: "🏴‍☠️ 海盗腔",    file: "prompts/pirate.txt" },
  { id: "shakespeare", label: "🎭 莎士比亚",   file: "prompts/shakespeare.txt" },
];

// ─── 状态 ────────────────────────────────────────────────
let selectedVibe = null;
let promptCache = {};    // 缓存已加载的 prompt
let isRunning = false;

// ═══════════════════════════════════════════════════════════
//  DOM 引用
// ═══════════════════════════════════════════════════════════

const $ = (sel) => document.querySelector(sel);
const $input     = $("#userInput");
const $charCount = $("#charCount");
const $vibes     = $("#vibeContainer");
const $goBtn     = $("#goBtn");
const $result    = $("#result");
const $resultTag = $("#resultVibeTag");
const $resultTxt = $("#resultText");
const $copyBtn   = $("#copyBtn");
const $imgArea   = $("#imageArea");
const $error     = $("#errorMsg");
const $keyInput  = $("#apiKeyInput");
const $keyDot    = $("#keyDot");

// ═══════════════════════════════════════════════════════════
//  初始化
// ═══════════════════════════════════════════════════════════

export function init() {
  // 渲染风格按钮
  $vibes.innerHTML = VIBES.map(v =>
    `<button class="vibe-btn" data-vibe="${v.id}">${v.label}</button>`
  ).join("");

  // 事件绑定
  $vibes.addEventListener("click", onVibeClick);
  $goBtn.addEventListener("click", onTranslate);
  $copyBtn.addEventListener("click", onCopy);
  $input.addEventListener("input", updateCharCount);
  $keyInput.addEventListener("input", onKeyChange);

  // 尝试从 localStorage 恢复 key
  const savedKey = localStorage.getItem("zai_api_key");
  if (savedKey) {
    $keyInput.value = savedKey;
    setApiKey(savedKey);
    $keyDot.classList.add("active");
  }

  updateCharCount();
  updateGoBtn();
}

// ═══════════════════════════════════════════════════════════
//  事件处理
// ═══════════════════════════════════════════════════════════

function onKeyChange(e) {
  const key = e.target.value.trim();
  setApiKey(key);
  localStorage.setItem("zai_api_key", key);
  $keyDot.classList.toggle("active", !!key);
  updateGoBtn();
}

function onVibeClick(e) {
  const btn = e.target.closest(".vibe-btn");
  if (!btn) return;

  // 切换选中
  document.querySelectorAll(".vibe-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  selectedVibe = btn.dataset.vibe;
  updateGoBtn();
}

function updateCharCount() {
  const len = $input.value.length;
  $charCount.textContent = `${len} 字`;
}

function updateGoBtn() {
  $goBtn.disabled = !hasApiKey() || !selectedVibe || !$input.value.trim() || isRunning;
}

// ─── 核心: 翻译 ─────────────────────────────────────────

async function onTranslate() {
  const text = $input.value.trim();
  if (!text || !selectedVibe || isRunning) return;

  isRunning = true;
  updateGoBtn();
  hideError();

  // 显示结果区
  $result.classList.remove("hidden");
  $result.classList.add("fade-in");
  const vibe = VIBES.find(v => v.id === selectedVibe);
  $resultTag.textContent = vibe.label;
  $resultTxt.innerHTML = '<span class="cursor"></span>';
  $imgArea.innerHTML = "";

  try {
    // 1) 加载 system prompt
    const systemPrompt = await loadPrompt(vibe.file);

    // 2) 流式翻译
    let fullText = "";
    await chatStream(text, {
      system: systemPrompt,
      temperature: 0.85,
      onChunk: (token) => {
        fullText += token;
        $resultTxt.innerHTML = escapeHtml(fullText) + '<span class="cursor"></span>';
        // 自动滚动到底部
        $resultTxt.scrollTop = $resultTxt.scrollHeight;
      },
      onDone: () => {
        $resultTxt.innerHTML = escapeHtml(fullText);
      },
    });

    // 3) 生成配图
    $imgArea.innerHTML = `
      <div class="img-label">🎨 CogView-4 配图生成中...</div>
      <div class="img-loading"><div class="spinner"></div> 正在绘制...</div>
    `;

    try {
      const imgPrompt = buildImagePrompt(text, fullText, vibe.id);
      const { url } = await generateImage(imgPrompt, { size: "1344x768" });
      $imgArea.innerHTML = `
        <div class="img-label">🎨 CogView-4 配图</div>
        <img src="${url}" alt="vibe illustration" class="fade-in" />
      `;
    } catch (imgErr) {
      $imgArea.innerHTML = `<div class="img-label" style="color:var(--text3)">⚠️ 配图生成失败: ${imgErr.message}</div>`;
    }

  } catch (err) {
    showError(err.message);
    $resultTxt.innerHTML = "";
  } finally {
    isRunning = false;
    updateGoBtn();
  }
}

// ─── 复制结果 ────────────────────────────────────────────

async function onCopy() {
  const text = $resultTxt.textContent;
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    $copyBtn.textContent = "✓ 已复制";
    $copyBtn.classList.add("copied");
    setTimeout(() => {
      $copyBtn.textContent = "复制";
      $copyBtn.classList.remove("copied");
    }, 2000);
  } catch {
    // fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    $copyBtn.textContent = "✓ 已复制";
    setTimeout(() => { $copyBtn.textContent = "复制"; }, 2000);
  }
}

// ═══════════════════════════════════════════════════════════
//  工具函数
// ═══════════════════════════════════════════════════════════

/** 加载 prompt 文件 (带缓存) */
async function loadPrompt(file) {
  if (promptCache[file]) return promptCache[file];
  const res = await fetch(file);
  if (!res.ok) throw new Error(`加载 prompt 失败: ${file}`);
  const text = await res.text();
  promptCache[file] = text;
  return text;
}

/** 根据风格生成配图 prompt */
function buildImagePrompt(original, translated, vibeId) {
  const themes = {
    formal:      "a professional corporate office scene, clean modern design, blue tones, business meeting atmosphere, minimalist, elegant",
    genz:        "vibrant neon colors, social media aesthetic, trendy pop art style, energetic, youth culture, bold graphic design, pink and purple",
    classical:   "traditional Chinese ink painting style, misty mountains, bamboo and calligraphy brushes, serene ancient Chinese landscape, watercolor",
    pirate:      "a pirate ship on stormy seas, treasure map, golden doubloons, dramatic sunset, adventure illustration, cinematic",
    shakespeare: "an ornate Elizabethan theatre stage, velvet curtains, candlelight, dramatic spotlight, classic theatrical scene, renaissance art style",
  };

  const theme = themes[vibeId] || "abstract colorful illustration";
  // 从原文提取一点语义信息
  const snippet = original.slice(0, 40).replace(/['"]/g, "");
  return `${theme}, inspired by the concept: "${snippet}", high quality illustration, no text in image`;
}

/** HTML 转义 */
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 显示/隐藏错误 */
function showError(msg) {
  $error.textContent = `❌ ${msg}`;
  $error.classList.remove("hidden");
}
function hideError() {
  $error.classList.add("hidden");
}

// ─── 监听输入变化 ────────────────────────────────────────
$input?.addEventListener("input", updateGoBtn);

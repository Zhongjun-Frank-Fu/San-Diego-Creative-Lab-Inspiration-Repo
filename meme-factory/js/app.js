/**
 * app.js — Meme 工厂主逻辑
 *
 * 流程: 输入话题 → GLM-5 生成文案 → CogView-4 生成背景 → Canvas 合成 → 下载/分享
 */

import { setApiKey, hasApiKey } from "./zai-utils.js";
import { generateMemeText, generateMemeBackground } from "./meme-engine.js";
import { renderMeme, downloadMeme, STYLES } from "./canvas-render.js";

// ═══════════════════════════════════════════════════════════
//  状态
// ═══════════════════════════════════════════════════════════

let state = {
  isRunning: false,
  currentStyle: "classic",
  memeData: null,    // { top, bottom, imagePrompt, mood, imageUrl }
};

// ═══════════════════════════════════════════════════════════
//  DOM
// ═══════════════════════════════════════════════════════════

const $ = (s) => document.querySelector(s);
const $all = (s) => document.querySelectorAll(s);

export function init() {
  // 渲染样式按钮
  const $styles = $("#styleContainer");
  $styles.innerHTML = Object.values(STYLES).map(s =>
    `<button class="style-btn ${s.id === state.currentStyle ? "active" : ""}" data-style="${s.id}">
      <span class="style-preview" style="color:${s.color};text-shadow:1px 1px 0 ${s.strokeColor || 'transparent'}">Aa</span>
      <span class="style-label">${s.label}</span>
    </button>`
  ).join("");

  // 事件绑定
  $styles.addEventListener("click", onStyleClick);
  $("#goBtn").addEventListener("click", onGenerate);
  $("#downloadBtn").addEventListener("click", onDownload);
  $("#regenerateBtn").addEventListener("click", onRegenerate);
  $("#topEdit").addEventListener("input", onTextEdit);
  $("#bottomEdit").addEventListener("input", onTextEdit);
  $("#apiKeyInput").addEventListener("input", onKeyChange);

  // 快捷灵感按钮
  $("#inspirations").addEventListener("click", (e) => {
    const btn = e.target.closest(".inspo-btn");
    if (btn) {
      $("#topicInput").value = btn.dataset.topic;
      updateGoBtn();
    }
  });

  $("#topicInput").addEventListener("input", updateGoBtn);

  // 恢复 API Key
  const saved = localStorage.getItem("zai_api_key");
  if (saved) {
    $("#apiKeyInput").value = saved;
    setApiKey(saved);
    $("#keyDot").classList.add("active");
  }

  updateGoBtn();
}

// ═══════════════════════════════════════════════════════════
//  事件处理
// ═══════════════════════════════════════════════════════════

function onKeyChange(e) {
  const key = e.target.value.trim();
  setApiKey(key);
  localStorage.setItem("zai_api_key", key);
  $("#keyDot").classList.toggle("active", !!key);
  updateGoBtn();
}

function onStyleClick(e) {
  const btn = e.target.closest(".style-btn");
  if (!btn) return;
  $all(".style-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  state.currentStyle = btn.dataset.style;

  // 如果已有 meme, 实时重新渲染
  if (state.memeData?.imageUrl) {
    reRender();
  }
}

function updateGoBtn() {
  const canGo = hasApiKey() && $("#topicInput").value.trim() && !state.isRunning;
  $("#goBtn").disabled = !canGo;
}

// ─── 核心: 生成 Meme ────────────────────────────────────

async function onGenerate() {
  const topic = $("#topicInput").value.trim();
  if (!topic || state.isRunning) return;

  state.isRunning = true;
  updateGoBtn();
  hideError();
  showWorkspace();

  // 进度条
  setProgress(1, "GLM-5 正在构思文案...");

  try {
    // Step 1: 生成文案
    const memeText = await generateMemeText(topic);
    state.memeData = { ...memeText, imageUrl: null };

    // 显示文案到编辑框
    $("#topEdit").value = memeText.top;
    $("#bottomEdit").value = memeText.bottom;
    $("#moodTag").textContent = memeText.mood;
    $("#moodTag").className = `mood-tag mood-${memeText.mood}`;

    setProgress(2, "CogView-4 正在绘制背景...");

    // Step 2: 生成背景图
    const imageUrl = await generateMemeBackground(memeText.imagePrompt);
    state.memeData.imageUrl = imageUrl;

    setProgress(3, "Canvas 合成中...");

    // Step 3: Canvas 渲染
    await reRender();

    setProgress(4, "完成！");
    showActions();

  } catch (err) {
    showError(err.message);
  } finally {
    state.isRunning = false;
    updateGoBtn();
  }
}

/** 重新渲染 (样式切换或文字编辑后) */
async function reRender() {
  if (!state.memeData?.imageUrl) return;
  const canvas = $("#memeCanvas");
  await renderMeme(canvas, {
    imageUrl: state.memeData.imageUrl,
    topText: $("#topEdit").value,
    bottomText: $("#bottomEdit").value,
    styleId: state.currentStyle,
  });
}

/** 文字编辑实时预览 (节流) */
let editTimer;
function onTextEdit() {
  clearTimeout(editTimer);
  editTimer = setTimeout(() => reRender(), 300);
}

/** 重新生成文案 (保留背景图) */
async function onRegenerate() {
  const topic = $("#topicInput").value.trim();
  if (!topic || state.isRunning) return;

  state.isRunning = true;
  setProgress(1, "重新生成文案...");

  try {
    const memeText = await generateMemeText(topic);
    state.memeData = { ...memeText, imageUrl: state.memeData?.imageUrl };
    $("#topEdit").value = memeText.top;
    $("#bottomEdit").value = memeText.bottom;
    $("#moodTag").textContent = memeText.mood;

    if (state.memeData.imageUrl) {
      await reRender();
    }
    setProgress(4, "完成！");
  } catch (err) {
    showError(err.message);
  } finally {
    state.isRunning = false;
  }
}

/** 下载 */
function onDownload() {
  const canvas = $("#memeCanvas");
  if (!canvas.width) return;
  const topic = $("#topicInput").value.trim().slice(0, 20);
  downloadMeme(canvas, `meme-${topic || "untitled"}.png`);
}

// ═══════════════════════════════════════════════════════════
//  UI 辅助
// ═══════════════════════════════════════════════════════════

function setProgress(step, text) {
  const $steps = $all(".prog-step");
  $steps.forEach((el, i) => {
    el.classList.toggle("active", i < step);
    el.classList.toggle("current", i === step - 1);
  });
  $("#progressLabel").textContent = text;
}

function showWorkspace() {
  $("#workspace").classList.remove("hidden");
  $("#workspace").classList.add("fade-in");
}

function showActions() {
  $("#actionBar").classList.remove("hidden");
}

function showError(msg) {
  const el = $("#errorMsg");
  el.textContent = `❌ ${msg}`;
  el.classList.remove("hidden");
}

function hideError() {
  $("#errorMsg").classList.add("hidden");
}

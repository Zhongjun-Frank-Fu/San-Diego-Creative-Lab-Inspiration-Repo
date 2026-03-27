/**
 * canvas-render.js — Meme Canvas 合成引擎
 *
 * 将背景图 + 上/下文字合成为经典 meme 格式
 * 支持多种样式预设、自动换行、描边/阴影效果
 */

// ═══════════════════════════════════════════════════════════
//  样式预设
// ═══════════════════════════════════════════════════════════

export const STYLES = {
  classic: {
    id: "classic",
    label: "经典白字",
    font: '"Impact", "Arial Black", "Noto Sans SC", sans-serif',
    fontSize: 56,
    color: "#FFFFFF",
    strokeColor: "#000000",
    strokeWidth: 3,
    shadow: false,
    uppercase: true,
    bg: null,
  },
  dark: {
    id: "dark",
    label: "暗黑模式",
    font: '"Arial Black", "Noto Sans SC", sans-serif',
    fontSize: 48,
    color: "#FF4444",
    strokeColor: "#000000",
    strokeWidth: 4,
    shadow: true,
    uppercase: false,
    bg: "rgba(0,0,0,0.4)",
  },
  cute: {
    id: "cute",
    label: "可爱粉色",
    font: '"Comic Sans MS", "Noto Sans SC", cursive, sans-serif',
    fontSize: 44,
    color: "#FF69B4",
    strokeColor: "#FFFFFF",
    strokeWidth: 3,
    shadow: true,
    uppercase: false,
    bg: "rgba(255,255,255,0.25)",
  },
  minimal: {
    id: "minimal",
    label: "极简黑字",
    font: '"Helvetica Neue", "Noto Sans SC", Arial, sans-serif',
    fontSize: 40,
    color: "#1a1a1a",
    strokeColor: null,
    strokeWidth: 0,
    shadow: false,
    uppercase: false,
    bg: "rgba(255,255,255,0.85)",
  },
};

// ═══════════════════════════════════════════════════════════
//  核心渲染
// ═══════════════════════════════════════════════════════════

/**
 * 在 Canvas 上渲染完整 meme
 *
 * @param {HTMLCanvasElement} canvas
 * @param {object} opts
 * @param {string} opts.imageUrl - 背景图 URL
 * @param {string} opts.topText - 上方文字
 * @param {string} opts.bottomText - 下方文字
 * @param {string} [opts.styleId="classic"] - 样式预设 ID
 * @returns {Promise<void>}
 */
export async function renderMeme(canvas, opts) {
  const {
    imageUrl,
    topText = "",
    bottomText = "",
    styleId = "classic",
  } = opts;

  const style = STYLES[styleId] || STYLES.classic;
  const ctx = canvas.getContext("2d");

  // 1) 加载背景图
  const img = await loadImage(imageUrl);

  // 2) 设定 Canvas 尺寸 (固定 800x600 或按图片比例)
  const W = 800;
  const H = Math.round((img.height / img.width) * W);
  canvas.width = W;
  canvas.height = Math.max(H, 500); // 最小高度

  // 3) 绘制背景图 (cover 模式)
  drawCover(ctx, img, W, canvas.height);

  // 4) 绘制文字
  if (topText) {
    drawMemeText(ctx, topText, W, "top", style, canvas.height);
  }
  if (bottomText) {
    drawMemeText(ctx, bottomText, W, "bottom", style, canvas.height);
  }
}

/**
 * 仅更新文字 (不重新加载图片, 用于实时预览)
 */
export function renderTextOnly(canvas, opts) {
  const { topText = "", bottomText = "", styleId = "classic", bgSnapshot } = opts;
  const style = STYLES[styleId] || STYLES.classic;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  // 恢复背景快照
  if (bgSnapshot) {
    ctx.putImageData(bgSnapshot, 0, 0);
  }

  if (topText) drawMemeText(ctx, topText, W, "top", style, H);
  if (bottomText) drawMemeText(ctx, bottomText, W, "bottom", style, H);
}

/**
 * 保存背景快照 (不含文字, 用于实时编辑)
 */
export function saveBgSnapshot(canvas) {
  const ctx = canvas.getContext("2d");
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

// ═══════════════════════════════════════════════════════════
//  文字绘制
// ═══════════════════════════════════════════════════════════

function drawMemeText(ctx, text, canvasW, position, style, canvasH) {
  const {
    font, fontSize, color, strokeColor, strokeWidth,
    shadow, uppercase, bg,
  } = style;

  const displayText = uppercase ? text.toUpperCase() : text;
  const maxWidth = canvasW - 60; // 两侧留 30px 边距
  const lineHeight = fontSize * 1.15;

  ctx.font = `bold ${fontSize}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  // 自动换行
  const lines = wrapText(ctx, displayText, maxWidth);

  // 计算 Y 起始位置
  const totalHeight = lines.length * lineHeight;
  let startY;
  if (position === "top") {
    startY = 20;
  } else {
    startY = canvasH - totalHeight - 24;
  }

  // 背景条 (某些样式)
  if (bg) {
    const padding = 12;
    ctx.fillStyle = bg;
    ctx.fillRect(
      0,
      startY - padding,
      canvasW,
      totalHeight + padding * 2
    );
  }

  // 绘制每行文字
  for (let i = 0; i < lines.length; i++) {
    const x = canvasW / 2;
    const y = startY + i * lineHeight;

    // 阴影
    if (shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.7)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }

    // 描边
    if (strokeColor && strokeWidth > 0) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth * 2; // Canvas 描边是居中的
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.strokeText(lines[i], x, y);
    }

    // 填充
    ctx.fillStyle = color;
    ctx.shadowColor = "transparent"; // 填充不加阴影 (已由描边覆盖)
    ctx.fillText(lines[i], x, y);

    // 重置阴影
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }
}

// ═══════════════════════════════════════════════════════════
//  工具函数
// ═══════════════════════════════════════════════════════════

/** 自动换行 */
function wrapText(ctx, text, maxWidth) {
  // 如果本身就短, 直接返回
  if (ctx.measureText(text).width <= maxWidth) {
    return [text];
  }

  const words = text.split("");  // 按字符拆分 (中文友好)
  const lines = [];
  let currentLine = "";

  for (const char of words) {
    const testLine = currentLine + char;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = char;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);

  return lines;
}

/** 加载图片为 Image 对象 */
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // CogView-4 图片需要跨域
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("图片加载失败"));
    img.src = url;
  });
}

/** Cover 模式绘制图片 (裁切填满) */
function drawCover(ctx, img, canvasW, canvasH) {
  const imgRatio = img.width / img.height;
  const canvasRatio = canvasW / canvasH;

  let sx, sy, sw, sh;
  if (imgRatio > canvasRatio) {
    // 图片更宽 — 裁左右
    sh = img.height;
    sw = img.height * canvasRatio;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    // 图片更高 — 裁上下
    sw = img.width;
    sh = img.width / canvasRatio;
    sx = 0;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvasW, canvasH);
}

/**
 * 导出 Canvas 为 PNG Blob
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<Blob>}
 */
export function canvasToBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

/**
 * 触发下载
 * @param {HTMLCanvasElement} canvas
 * @param {string} [filename="meme.png"]
 */
export function downloadMeme(canvas, filename = "meme.png") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

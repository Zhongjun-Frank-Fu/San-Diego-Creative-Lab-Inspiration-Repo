/**
 * builder/CodeGen.js — 代码生成引擎
 *
 * 将结构化组件计划 → 可在 iframe 中运行的完整 HTML
 * 使用 Tailwind CDN + 内联 React (UMD)
 */

import { COMPONENT_GENERATORS } from "../templates/index.js";

/**
 * 从计划生成完整可运行的 HTML
 *
 * @param {object} plan - { layout, theme, components }
 * @returns {string} 完整 HTML (可直接放入 iframe)
 */
export function generateCode(plan) {
  const { layout, theme, components } = plan;

  // 为每个组件生成 JSX
  const componentCodes = components.map(comp => {
    const generator = COMPONENT_GENERATORS[comp.type];
    if (generator) {
      return generator(comp, theme);
    }
    return generateFallback(comp, theme);
  });

  // 组装页面布局
  const layoutClass = getLayoutClass(layout.layout);
  const themeVars = getThemeVars(theme);

  const orderedComponents = (layout.componentOrder || components.map(c => c.name))
    .map(name => {
      const idx = components.findIndex(c => c.name === name);
      return idx >= 0 ? componentCodes[idx] : "";
    })
    .filter(Boolean);

  return buildFullHTML({
    title: layout.title,
    themeVars,
    layoutClass,
    componentHTML: orderedComponents.join("\n\n"),
    style: theme.style,
    primary: theme.primary,
  });
}

/**
 * 构建完整 HTML 页面
 */
function buildFullHTML({ title, themeVars, layoutClass, componentHTML, style, primary }) {
  const bgClass = style === "dark"
    ? "bg-gray-950 text-gray-100"
    : "bg-gray-50 text-gray-900";

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(title)}</title>
<script src="https://cdn.tailwindcss.com"><\/script>
<script>
tailwind.config = {
  theme: { extend: { colors: { primary: tailwind.colors.${primary || "blue"} } } }
}
<\/script>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; }
  .fade-in { animation: fadeIn .4s ease-out; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  ${themeVars}
</style>
</head>
<body class="${bgClass} min-h-screen">

<div class="max-w-5xl mx-auto px-4 py-8">
  <!-- Header -->
  <header class="text-center mb-8 fade-in">
    <h1 class="text-3xl font-bold text-primary-600 mb-2">${escHtml(title)}</h1>
    <p class="text-sm text-gray-500">AI Generated Prototype · Powered by Z.ai</p>
  </header>

  <!-- Components -->
  <div class="${layoutClass}">
    ${componentHTML}
  </div>

  <!-- Footer -->
  <footer class="text-center text-xs text-gray-400 mt-12 py-4 border-t border-gray-200">
    Built with Z.ai GLM-5 Tool Calling + CogView-4
  </footer>
</div>

</body>
</html>`;
}

/**
 * 布局 class 映射
 */
function getLayoutClass(layout) {
  switch (layout) {
    case "two-column":
      return "grid grid-cols-1 md:grid-cols-2 gap-6";
    case "dashboard-grid":
      return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6";
    case "landing-page":
      return "space-y-8";
    case "single-column":
    default:
      return "space-y-6 max-w-2xl mx-auto";
  }
}

/**
 * 主题 CSS 变量
 */
function getThemeVars(theme) {
  if (theme.style === "playful") {
    return `body { background: linear-gradient(135deg, #fdf2f8, #eff6ff); }`;
  }
  if (theme.style === "corporate") {
    return `body { background: #f8fafc; }`;
  }
  return "";
}

/**
 * 回退: 未知类型的组件
 */
function generateFallback(comp, theme) {
  return `
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 fade-in">
    <h2 class="text-lg font-semibold text-primary-600 mb-2">${escHtml(comp.name)}</h2>
    <p class="text-gray-500 text-sm">${escHtml(comp.description)}</p>
    <div class="mt-4 p-4 bg-gray-50 rounded-lg text-center text-gray-400 text-sm">
      [${escHtml(comp.type)} 组件占位]
    </div>
  </div>`;
}

function escHtml(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * templates/index.js — 组件模板生成器
 *
 * 每种 type 对应一个 HTML 生成函数
 * 输入: component 定义 + theme
 * 输出: 可直接嵌入页面的 HTML 字符串
 */

const esc = (s) => (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ═══════════════════════════════════════════════════════════
//  Form — 表单组件
// ═══════════════════════════════════════════════════════════
function generateForm(comp, theme) {
  const fields = (comp.fields || []).map(f => {
    if (f.type === "select") {
      const opts = (f.options || []).map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
      return `
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">${esc(f.label)}</label>
        <select name="${esc(f.name)}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white">
          <option value="">请选择...</option>${opts}
        </select>
      </div>`;
    }
    if (f.type === "textarea") {
      return `
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">${esc(f.label)}</label>
        <textarea name="${esc(f.name)}" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="输入${esc(f.label)}..."></textarea>
      </div>`;
    }
    if (f.type === "checkbox") {
      return `
      <div class="flex items-center gap-2">
        <input type="checkbox" name="${esc(f.name)}" id="${esc(f.name)}" class="w-4 h-4 text-primary-600 rounded">
        <label for="${esc(f.name)}" class="text-sm text-gray-700">${esc(f.label)}</label>
      </div>`;
    }
    return `
    <div>
      <label class="block text-sm font-medium text-gray-700 mb-1">${esc(f.label)}</label>
      <input type="${f.type || "text"}" name="${esc(f.name)}" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500" placeholder="输入${esc(f.label)}...">
    </div>`;
  }).join("\n");

  return `
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 fade-in">
    <h2 class="text-lg font-semibold text-primary-600 mb-4">${esc(comp.name)}</h2>
    <p class="text-gray-500 text-sm mb-4">${esc(comp.description)}</p>
    <div class="space-y-4">
      ${fields}
      <button class="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">
        提交
      </button>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  List — 列表组件
// ═══════════════════════════════════════════════════════════
function generateList(comp, theme) {
  const cols = comp.columns || ["项目", "状态"];
  const headerCells = cols.map(c => `<th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">${esc(c)}</th>`).join("");

  // 生成 3 行示例数据
  const sampleRows = [1, 2, 3].map(i => {
    const cells = cols.map((c, ci) => {
      const val = ci === 0 ? `示例项 ${i}` : ci === cols.length - 1 ? `<span class="px-2 py-0.5 text-xs rounded-full bg-primary-100 text-primary-700">活跃</span>` : `数据 ${i}-${ci}`;
      return `<td class="px-4 py-3 text-sm">${val}</td>`;
    }).join("");
    return `<tr class="hover:bg-gray-50 transition-colors">${cells}</tr>`;
  }).join("\n");

  return `
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden fade-in">
    <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
      <h2 class="text-lg font-semibold text-primary-600">${esc(comp.name)}</h2>
      <span class="text-xs text-gray-400">${esc(comp.description)}</span>
    </div>
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gray-50""><tr>${headerCells}</tr></thead>
        <tbody class="divide-y divide-gray-100">${sampleRows}</tbody>
      </table>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  Card — 卡片组件
// ═══════════════════════════════════════════════════════════
function generateCard(comp, theme) {
  const c = comp.content || {};
  return `
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden fade-in">
    <div class="h-40 bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
      <span class="text-4xl">✨</span>
    </div>
    <div class="p-6">
      <h2 class="text-xl font-bold text-gray-900 mb-2">${esc(c.title || comp.name)}</h2>
      <p class="text-gray-500 text-sm mb-4">${esc(c.subtitle || comp.description)}</p>
      ${c.buttonText ? `<button class="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors">${esc(c.buttonText)}</button>` : ""}
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  Dashboard — 仪表板组件
// ═══════════════════════════════════════════════════════════
function generateDashboard(comp, theme) {
  return `
  <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 fade-in">
    <h2 class="text-lg font-semibold text-primary-600 mb-4">${esc(comp.name)}</h2>
    <p class="text-gray-500 text-sm mb-4">${esc(comp.description)}</p>
    <div class="h-48 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-200">
      <div class="text-center">
        <div class="text-3xl mb-2">📊</div>
        <div class="text-sm text-gray-400">图表区域</div>
        <div class="text-xs text-gray-300 mt-1">集成 Chart.js 或 Recharts</div>
      </div>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  Hero — 首屏/横幅组件
// ═══════════════════════════════════════════════════════════
function generateHero(comp, theme) {
  const c = comp.content || {};
  return `
  <div class="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 md:p-12 text-white text-center fade-in">
    <h1 class="text-3xl md:text-4xl font-bold mb-4">${esc(c.title || comp.name)}</h1>
    <p class="text-primary-100 text-lg mb-6 max-w-xl mx-auto">${esc(c.subtitle || comp.description)}</p>
    ${c.buttonText ? `<button class="px-6 py-3 bg-white text-primary-700 font-semibold rounded-lg hover:bg-primary-50 transition-colors shadow-lg">${esc(c.buttonText)}</button>` : ""}
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  Table — 数据表格组件
// ═══════════════════════════════════════════════════════════
function generateTable(comp, theme) {
  return generateList(comp, theme); // 复用列表模板
}

// ═══════════════════════════════════════════════════════════
//  Stats — 统计数字组件
// ═══════════════════════════════════════════════════════════
function generateStats(comp, theme) {
  const stats = comp.stats || [
    { label: "总计", value: "1,234", icon: "📈" },
    { label: "今日", value: "56", icon: "📅" },
    { label: "增长", value: "+12%", icon: "🚀" },
  ];

  const cards = stats.map(s => `
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 text-center">
      <div class="text-2xl mb-2">${esc(s.icon || "📊")}</div>
      <div class="text-2xl font-bold text-gray-900">${esc(s.value)}</div>
      <div class="text-xs text-gray-500 mt-1">${esc(s.label)}</div>
    </div>
  `).join("");

  return `
  <div class="fade-in">
    <h2 class="text-lg font-semibold text-primary-600 mb-4">${esc(comp.name)}</h2>
    <div class="grid grid-cols-2 md:grid-cols-${Math.min(stats.length, 4)} gap-4">
      ${cards}
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  Export
// ═══════════════════════════════════════════════════════════

export const COMPONENT_GENERATORS = {
  form: generateForm,
  list: generateList,
  card: generateCard,
  dashboard: generateDashboard,
  hero: generateHero,
  table: generateTable,
  stats: generateStats,
};

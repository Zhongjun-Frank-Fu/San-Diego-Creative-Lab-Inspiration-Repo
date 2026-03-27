export const MOCK_PLAN = {
  layout: { title: "猫咪体重追踪器", layout: "single-column", componentOrder: ["WeightForm", "WeightHistory", "WeightStats"] },
  theme: { primary: "emerald", style: "minimal" },
  components: [
    {
      id: "comp-0", name: "WeightForm", type: "form", description: "记录猫咪体重",
      fields: [
        { name: "catName", label: "猫咪名称", type: "text" },
        { name: "weight", label: "体重 (kg)", type: "number" },
        { name: "date", label: "记录日期", type: "date" },
        { name: "notes", label: "备注", type: "textarea" },
      ],
    },
    {
      id: "comp-1", name: "WeightHistory", type: "list", description: "体重记录列表",
      columns: ["日期", "猫咪", "体重", "变化"],
    },
    {
      id: "comp-2", name: "WeightStats", type: "stats", description: "体重统计概览",
      stats: [
        { label: "平均体重", value: "4.2 kg", icon: "⚖️" },
        { label: "记录次数", value: "28", icon: "📝" },
        { label: "最近趋势", value: "-0.3 kg", icon: "📉" },
      ],
    },
  ],
};

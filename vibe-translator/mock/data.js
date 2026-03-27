/**
 * mock/data.js — 离线 Demo 用的预生成数据
 * 当 Z.ai API 不可用时, 可在 app.js 中替换真实 API 调用
 */

export const MOCK_RESULTS = {
  formal: {
    input: "明天开会别迟到",
    output: "谨通知您，明日会议将按原定时间准时召开。恳请您合理安排行程，准时出席。如有特殊情况，请提前知会相关负责人。此致。",
    imageUrl: "https://via.placeholder.com/672x384/1a1a2e/4a7dff?text=Formal+Business+Style",
  },
  genz: {
    input: "明天开会别迟到",
    output: "家人们！！明天开会谁再迟到我跟谁急😤 deadline 都火烧眉毛了还有人摆烂 这波必须全员准时到场 不然真的芭比Q了🔥 冲冲冲！！！",
    imageUrl: "https://via.placeholder.com/672x384/1a1a2e/ec4899?text=Gen+Z+Vibe",
  },
  classical: {
    input: "明天开会别迟到",
    output: "明日当会于堂上，诸君宜早至，勿令时辰虚度。迟者恐失议事之机，慎之。",
    imageUrl: "https://via.placeholder.com/672x384/1a1a2e/d4af37?text=Classical+Chinese",
  },
  pirate: {
    input: "明天开会别迟到",
    output: "Ahoy ye scallywags! All hands on deck at tomorrow's gathering, sharp at the appointed hour! Any landlubber who dares show their face late shall be made to walk the plank! By Blackbeard's ghost, I'll have no tardiness aboard this ship! Arrr!",
    imageUrl: "https://via.placeholder.com/672x384/1a1a2e/f59e0b?text=Pirate+Speak",
  },
  shakespeare: {
    input: "明天开会别迟到",
    output: "Hark, good fellows! When morrow's sun doth rise upon our gathering, let no soul dare arrive when the appointed hour hath fled. For tardiness, that thief of time, doth steal the precious moments from our noble discourse. Be punctual, I prithee — or face the scorn of all assembled!",
    imageUrl: "https://via.placeholder.com/672x384/1a1a2e/a855f7?text=Shakespearean",
  },
};

/**
 * zai-utils/mock/responses.js
 * 预生成的 Mock 数据
 * 当 USE_MOCK=true 时, 各模块自动返回这些数据, 不调用真实 API
 */

export const MOCK_CHAT = {
  text: "你好！我是 Z.ai 的 GLM-5 模型。很高兴为你服务！我可以帮你写代码、翻译文本、回答问题等。有什么我可以帮你的吗？",
  usage: { prompt_tokens: 12, completion_tokens: 45, total_tokens: 57 },
};

export const MOCK_CHAT_VIBE_FORMAL = {
  text: "尊敬的先生/女士，承蒙您的垂询，谨此致以诚挚的问候。关于您所提及的事项，我方将以最高效率予以处理，并确保结果令您满意。此致，敬礼。",
  usage: { prompt_tokens: 50, completion_tokens: 60, total_tokens: 110 },
};

export const MOCK_CHAT_VIBE_GENZ = {
  text: "OMG 这也太绝了吧！！姐妹你这个 idea 简直 slay 全场 💅 我直接一整个大动作行动起来，这波属于是赢麻了属于是~",
  usage: { prompt_tokens: 50, completion_tokens: 55, total_tokens: 105 },
};

export const MOCK_CHAT_MEME = {
  text: JSON.stringify({
    top: "当你提交代码前忘了 git pull",
    bottom: "然后发现有 47 个 merge conflicts",
    image_prompt: "a cartoon developer looking at a computer screen with a shocked face, comic style",
  }),
  usage: { prompt_tokens: 40, completion_tokens: 60, total_tokens: 100 },
};

export const MOCK_CHAT_FLASHCARDS = {
  text: JSON.stringify([
    {
      question: "什么是光合作用？",
      answer: "光合作用是植物利用阳光将二氧化碳和水转化为葡萄糖和氧气的过程。",
      keywords: ["光合作用", "叶绿体", "光能", "葡萄糖"],
    },
    {
      question: "光合作用的化学方程式是什么？",
      answer: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂（在光和叶绿体的作用下）",
      keywords: ["化学方程式", "二氧化碳", "水", "氧气"],
    },
    {
      question: "光合作用发生在植物的哪个部位？",
      answer: "主要发生在叶片的叶绿体中，特别是叶肉细胞的叶绿体类囊体膜上。",
      keywords: ["叶绿体", "类囊体", "叶肉细胞"],
    },
  ]),
  usage: { prompt_tokens: 200, completion_tokens: 300, total_tokens: 500 },
};

export const MOCK_IMAGE = {
  url: "https://via.placeholder.com/1024x1024/1a1a2e/e8e6e3?text=CogView-4+Mock+Image",
};

export const MOCK_VISION = {
  text: "这张照片展示了一个阳光明媚的海滩场景。画面中可以看到金色的沙滩、蔚蓝的海水和几棵椰子树。天空晴朗，有少量白云。远处有几个人在海边散步。整体氛围温暖宁静，适合度假。",
};

export const MOCK_EMBEDDING = {
  vector: new Array(2048).fill(0).map(() => Math.random() * 2 - 1),
};

export const MOCK_TOOL_CALLS = {
  toolCalls: [
    {
      id: "call_mock_001",
      function: {
        name: "create_component",
        arguments: {
          name: "WeightTracker",
          type: "form",
          props: {
            title: "猫咪体重记录",
            fields: ["name", "weight", "date"],
          },
        },
      },
    },
    {
      id: "call_mock_002",
      function: {
        name: "create_component",
        arguments: {
          name: "WeightChart",
          type: "dashboard",
          props: {
            title: "体重趋势图",
            chartType: "line",
          },
        },
      },
    },
  ],
};

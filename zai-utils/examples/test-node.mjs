/**
 * zai-utils/examples/test-node.mjs
 * Node.js 快速测试脚本 (需要 Node 18+)
 *
 * 用法:
 *   ZAI_API_KEY=your-key node examples/test-node.mjs
 *   ZAI_API_KEY=your-key node examples/test-node.mjs chat
 *   ZAI_API_KEY=your-key node examples/test-node.mjs image
 */

import {
  setApiKey, hasApiKey,
  chatComplete, chatStream,
  generateImage,
  getEmbedding, getEmbeddings, cosineSim,
  chatWithTools, defineTool,
} from "../index.js";

// ─── 检查 API Key ────────────────────────────────────────
if (!hasApiKey()) {
  console.error("❌ 请设置环境变量: ZAI_API_KEY=your-key");
  process.exit(1);
}

const testName = process.argv[2] || "all";
console.log(`\n🚀 zai-utils 测试 (${testName})\n${"─".repeat(40)}\n`);

// ─── Chat 测试 ───────────────────────────────────────────
async function testChat() {
  console.log("💬 [Chat] 非流式...");
  const { text, usage } = await chatComplete("用一句话解释什么是 API");
  console.log(`   回复: ${text}`);
  console.log(`   Token: ${usage.total_tokens}\n`);

  console.log("💬 [Chat] 流式...");
  process.stdout.write("   ");
  await chatStream("写一首关于编程的五言绝句", {
    onChunk: (token) => process.stdout.write(token),
    onDone: () => console.log("\n"),
  });
}

// ─── Image 测试 ──────────────────────────────────────────
async function testImage() {
  console.log("🎨 [Image] 生成图片...");
  const { url } = await generateImage("A happy golden retriever wearing sunglasses on a beach");
  console.log(`   图片 URL: ${url}\n`);
}

// ─── Embedding 测试 ──────────────────────────────────────
async function testEmbed() {
  console.log("📐 [Embed] 计算相似度...");
  const words = ["人工智能", "机器学习", "烹饪"];
  const { vectors } = await getEmbeddings(words);
  console.log(`   向量维度: ${vectors[0].length}`);
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const sim = cosineSim(vectors[i], vectors[j]);
      console.log(`   "${words[i]}" ↔ "${words[j]}" = ${(sim * 100).toFixed(1)}%`);
    }
  }
  console.log();
}

// ─── Tool Calling 测试 ───────────────────────────────────
async function testTools() {
  console.log("🔧 [Tools] 需求拆解...");
  const tools = [
    defineTool("create_component", "创建一个 UI 组件", {
      type: "object",
      properties: {
        name: { type: "string" },
        type: { type: "string", enum: ["form", "list", "card"] },
        description: { type: "string" },
      },
      required: ["name", "type"],
    }),
  ];
  const { toolCalls, text } = await chatWithTools("做一个待办事项清单应用", {
    tools,
    system: "根据用户需求拆解为 UI 组件，每个功能点对应一个 create_component 调用。",
  });
  console.log(`   拆解出 ${toolCalls.length} 个组件:`);
  toolCalls.forEach((tc, i) => {
    console.log(`   ${i + 1}. [${tc.function.arguments.type}] ${tc.function.arguments.name}`);
  });
  if (text) console.log(`   补充: ${text}`);
  console.log();
}

// ─── 执行 ────────────────────────────────────────────────
const tests = { chat: testChat, image: testImage, embed: testEmbed, tools: testTools };

try {
  if (testName === "all") {
    for (const fn of Object.values(tests)) await fn();
  } else if (tests[testName]) {
    await tests[testName]();
  } else {
    console.log(`未知测试: ${testName}\n可用: ${Object.keys(tests).join(", ")}, all`);
  }
  console.log("✅ 全部通过!");
} catch (err) {
  console.error(`\n❌ 测试失败: ${err.message}`);
  if (err.data) console.error("   API 返回:", JSON.stringify(err.data, null, 2));
  process.exit(1);
}

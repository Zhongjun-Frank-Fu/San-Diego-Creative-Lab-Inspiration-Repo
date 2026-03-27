import React, { useState, useCallback } from "react";
import { setApiKey, hasApiKey } from "./api/config.js";
import { extractFlashcards } from "./api/zai-chat.js";
import { generateCardImages } from "./api/zai-image.js";
import { embedCards, searchCards } from "./api/zai-embed.js";
import NoteInput from "./components/NoteInput.jsx";
import CardDeck from "./components/CardDeck.jsx";
import SearchBar from "./components/SearchBar.jsx";

// ─── 步骤定义 ────────────────────────────────────────────
const STEPS = [
  { id: "extract", label: "提取知识点", icon: "📝" },
  { id: "embed",   label: "向量化",     icon: "📐" },
  { id: "image",   label: "生成助记图", icon: "🎨" },
  { id: "done",    label: "完成",       icon: "✅" },
];

export default function App() {
  // ─── 状态 ──────────────────────────────────────────────
  const [apiKey, setKey] = useState(() => localStorage.getItem("zai_api_key") || "");
  const [notes, setNotes] = useState("");
  const [cards, setCards] = useState([]);
  const [displayCards, setDisplayCards] = useState([]); // 搜索过滤后
  const [step, setStep] = useState(-1); // -1=未开始, 0-3=步骤
  const [error, setError] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResultCount, setSearchResultCount] = useState(null);

  const isLoading = step >= 0 && step < STEPS.length - 1;

  // ─── API Key 处理 ──────────────────────────────────────
  const handleKeyChange = (e) => {
    const key = e.target.value.trim();
    setKey(key);
    setApiKey(key);
    localStorage.setItem("zai_api_key", key);
  };

  // 初始化 key
  if (apiKey && !hasApiKey()) {
    setApiKey(apiKey);
  }

  // ─── 核心流程: 生成闪卡 ────────────────────────────────
  const handleGenerate = useCallback(async () => {
    if (!notes.trim() || notes.length < 20) return;
    setError(null);
    setCards([]);
    setDisplayCards([]);
    setSearchResultCount(null);

    try {
      // Step 0: 提取知识点
      setStep(0);
      const extracted = await extractFlashcards(notes);
      setCards(extracted);
      setDisplayCards(extracted);

      // Step 1: 生成 Embeddings (用于语义搜索)
      setStep(1);
      let withEmbeddings;
      try {
        withEmbeddings = await embedCards(extracted);
        setCards(withEmbeddings);
        setDisplayCards(withEmbeddings);
      } catch {
        // Embeddings 失败不阻塞主流程
        withEmbeddings = extracted;
      }

      // Step 2: 生成助记图 (逐张, 后台进行)
      setStep(2);
      const imageMap = await generateCardImages(
        withEmbeddings.slice(0, 8), // 最多 8 张图, 节约 API 额度
        (idx, total) => {
          // 逐张更新卡片
          // (图片加载是渐进的，已生成的会即时显示)
        }
      );

      // 合并图片 URL 到卡片
      const withImages = withEmbeddings.map(c => ({
        ...c,
        imageUrl: imageMap.get(c.id) || c.imageUrl,
      }));
      setCards(withImages);
      setDisplayCards(withImages);

      // Step 3: 完成
      setStep(3);

    } catch (err) {
      setError(err.message || "生成失败，请重试");
      setStep(-1);
    }
  }, [notes]);

  // ─── 语义搜索 ──────────────────────────────────────────
  const handleSearch = useCallback(async (query) => {
    if (!query) {
      setDisplayCards(cards);
      setSearchResultCount(null);
      return;
    }

    // 检查是否有 embeddings
    if (!cards.some(c => c.embedding)) {
      // 无 embeddings — 回退到关键词搜索
      const filtered = cards.filter(c =>
        c.question.includes(query) ||
        c.answer.includes(query) ||
        c.keywords.some(k => k.includes(query))
      );
      setDisplayCards(filtered);
      setSearchResultCount(filtered.length);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchCards(query, cards);
      // 只显示相似度 > 0.3 的
      const relevant = results.filter(r => r.score > 0.3);
      setDisplayCards(relevant.map(r => r.card));
      setSearchResultCount(relevant.length);
    } catch {
      // 搜索失败回退到全部
      setDisplayCards(cards);
      setSearchResultCount(null);
    } finally {
      setIsSearching(false);
    }
  }, [cards]);

  // ─── 导出 JSON ─────────────────────────────────────────
  const handleExport = () => {
    const exportData = cards.map(c => ({
      question: c.question,
      answer: c.answer,
      keywords: c.keywords,
    }));
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `flashcards-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ─── 渲染 ──────────────────────────────────────────────
  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo">🧠</div>
        <h1>智能闪卡生成器</h1>
        <p>粘贴笔记 → GLM-5 提取知识点 → CogView-4 生成助记图 → Embeddings 语义搜索</p>
      </header>

      {/* API Key */}
      <div className="key-bar">
        <input
          type="password"
          value={apiKey}
          onChange={handleKeyChange}
          placeholder="粘贴你的 Z.ai API Key..."
        />
        <div className="status">
          <div className={`dot ${apiKey ? "active" : ""}`} />
          <span>Z.ai</span>
        </div>
      </div>

      {/* Error */}
      {error && <div className="error-msg">{error}</div>}

      {/* Step 1: Input */}
      {step < 3 && (
        <NoteInput
          value={notes}
          onChange={setNotes}
          onSubmit={handleGenerate}
          isLoading={isLoading}
        />
      )}

      {/* Progress Steps */}
      {step >= 0 && (
        <div className="steps-bar">
          {STEPS.map((s, i) => (
            <div
              key={s.id}
              className={`step-item ${i < step ? "done" : ""} ${i === step ? "current" : ""}`}
            >
              <div className="step-icon">{i < step ? "✓" : s.icon}</div>
              <span className="step-label">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Step 2: Cards */}
      {cards.length > 0 && (
        <div className="results-section">
          {/* Toolbar */}
          <div className="results-toolbar">
            <div className="results-count">
              {cards.length} 张闪卡
            </div>
            <div className="results-actions">
              <button className="tool-btn" onClick={handleExport} title="导出 JSON">
                📥 导出
              </button>
              <button
                className="tool-btn"
                onClick={() => { setStep(-1); setCards([]); setDisplayCards([]); setNotes(""); }}
                title="重新开始"
              >
                🔄 重来
              </button>
            </div>
          </div>

          {/* Search */}
          <SearchBar
            onSearch={handleSearch}
            isSearching={isSearching}
            resultCount={searchResultCount}
            totalCount={cards.length}
          />

          {/* Card Deck */}
          <CardDeck cards={displayCards} />
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        Build with <a href="https://trae.ai" target="_blank" rel="noreferrer">TRAE</a> &{" "}
        <a href="https://z.ai" target="_blank" rel="noreferrer">Z.ai</a> ·
        GLM-5 + CogView-4 + Embeddings
      </footer>
    </div>
  );
}

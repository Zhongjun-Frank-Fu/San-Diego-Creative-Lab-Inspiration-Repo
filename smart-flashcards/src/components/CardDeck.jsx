import React, { useState, useEffect, useCallback } from "react";
import FlashCard from "./FlashCard.jsx";

/**
 * CardDeck — 卡片浏览器
 * 左右导航 + 键盘快捷键 + 进度条
 */
export default function CardDeck({ cards }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 确保索引有效
  useEffect(() => {
    if (currentIndex >= cards.length) {
      setCurrentIndex(Math.max(0, cards.length - 1));
    }
  }, [cards.length, currentIndex]);

  const goPrev = useCallback(() => {
    setCurrentIndex((i) => (i > 0 ? i - 1 : cards.length - 1));
  }, [cards.length]);

  const goNext = useCallback(() => {
    setCurrentIndex((i) => (i < cards.length - 1 ? i + 1 : 0));
  }, [cards.length]);

  // 键盘导航
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") goPrev();
      if (e.key === "ArrowRight" || e.key === "d") goNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goPrev, goNext]);

  if (cards.length === 0) {
    return (
      <div className="deck-empty">
        <div className="deck-empty-icon">📭</div>
        <p>没有匹配的闪卡</p>
      </div>
    );
  }

  const card = cards[currentIndex];
  const progress = ((currentIndex + 1) / cards.length) * 100;

  return (
    <div className="card-deck">
      {/* 进度条 */}
      <div className="deck-progress">
        <div className="deck-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* 卡片区 */}
      <div className="deck-stage">
        <button className="deck-nav deck-prev" onClick={goPrev} aria-label="上一张">
          ‹
        </button>

        <FlashCard
          key={card.id}
          card={card}
          index={currentIndex}
          total={cards.length}
        />

        <button className="deck-nav deck-next" onClick={goNext} aria-label="下一张">
          ›
        </button>
      </div>

      {/* 底部点状指示器 (最多显示 15 个) */}
      <div className="deck-dots">
        {cards.slice(0, 15).map((_, i) => (
          <button
            key={i}
            className={`deck-dot ${i === currentIndex ? "active" : ""}`}
            onClick={() => setCurrentIndex(i)}
            aria-label={`第 ${i + 1} 张`}
          />
        ))}
        {cards.length > 15 && (
          <span className="deck-dots-more">+{cards.length - 15}</span>
        )}
      </div>

      {/* 键盘提示 */}
      <div className="deck-keys">
        ← → 或 A D 键翻页 · 点击卡片翻转
      </div>
    </div>
  );
}

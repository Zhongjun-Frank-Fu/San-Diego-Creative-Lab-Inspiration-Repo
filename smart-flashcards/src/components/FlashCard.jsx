import React, { useState } from "react";

/**
 * FlashCard — 单张翻转闪卡
 * 点击翻转，正面问题，背面答案 + 助记图
 */
export default function FlashCard({ card, index, total }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flashcard-wrapper">
      <div
        className={`flashcard ${flipped ? "flipped" : ""}`}
        onClick={() => setFlipped(!flipped)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === " " && setFlipped(!flipped)}
      >
        {/* 正面 — 问题 */}
        <div className="card-face card-front">
          <div className="card-badge">Q</div>
          <div className="card-question">{card.question}</div>
          <div className="card-hint">点击翻转查看答案</div>
          <div className="card-keywords">
            {card.keywords?.map((kw, i) => (
              <span key={i} className="kw-tag">{kw}</span>
            ))}
          </div>
        </div>

        {/* 背面 — 答案 + 图片 */}
        <div className="card-face card-back">
          <div className="card-badge card-badge-a">A</div>
          <div className="card-answer">{card.answer}</div>
          {card.imageUrl && (
            <img
              className="card-image"
              src={card.imageUrl}
              alt={card.keywords?.join(", ")}
              loading="lazy"
            />
          )}
          <div className="card-hint">点击翻回问题面</div>
        </div>
      </div>

      {/* 底部序号 */}
      <div className="card-counter">
        {index + 1} / {total}
      </div>
    </div>
  );
}

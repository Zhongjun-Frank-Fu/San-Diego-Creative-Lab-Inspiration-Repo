import React, { useState } from "react";

/**
 * StoryViewer — 绘本风格故事展示
 *
 * 页面结构:
 *   Page 0: 封面 (Cover Art + 故事标题)
 *   Page 1-N: 每页 = 一张原始照片 + 对应故事段落
 */
export default function StoryViewer({ photos, story, coverUrl, descriptions }) {
  const [currentPage, setCurrentPage] = useState(0);

  // 将故事按 "---" 分割成段落
  const paragraphs = story
    .split(/---+/)
    .map(p => p.trim())
    .filter(Boolean);

  const totalPages = 1 + Math.max(paragraphs.length, photos.length); // 封面 + 内页
  const progress = ((currentPage + 1) / totalPages) * 100;

  const goPrev = () => setCurrentPage(i => Math.max(0, i - 1));
  const goNext = () => setCurrentPage(i => Math.min(totalPages - 1, i + 1));

  // 键盘导航
  React.useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [totalPages]);

  return (
    <div className="story-viewer">
      {/* 进度条 */}
      <div className="sv-progress">
        <div className="sv-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="sv-stage">
        {/* 左箭头 */}
        <button className="sv-nav" onClick={goPrev} disabled={currentPage === 0}>‹</button>

        {/* 页面内容 */}
        <div className="sv-page">
          {currentPage === 0 ? (
            /* ─── 封面 ─── */
            <div className="sv-cover">
              {coverUrl ? (
                <img src={coverUrl} alt="story cover" className="sv-cover-img" />
              ) : (
                <div className="sv-cover-placeholder">📖</div>
              )}
              <div className="sv-cover-overlay">
                <div className="sv-cover-title">看图讲故事</div>
                <div className="sv-cover-subtitle">{photos.length} 张照片 · AI 创作</div>
              </div>
            </div>
          ) : (
            /* ─── 内页: 照片 + 段落 ─── */
            <div className="sv-spread">
              {/* 左: 照片 */}
              <div className="sv-photo-side">
                {photos[currentPage - 1] && (
                  <img
                    src={photos[currentPage - 1].thumbnail}
                    alt={`photo ${currentPage}`}
                    className="sv-photo"
                  />
                )}
                {descriptions?.[currentPage - 1] && (
                  <div className="sv-desc">
                    {descriptions[currentPage - 1].description?.slice(0, 80)}...
                  </div>
                )}
              </div>

              {/* 右: 故事文字 */}
              <div className="sv-text-side">
                <div className="sv-chapter-num">— {currentPage} —</div>
                <div className="sv-paragraph">
                  {paragraphs[currentPage - 1] || "（这一页还没有故事...）"}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 右箭头 */}
        <button className="sv-nav" onClick={goNext} disabled={currentPage === totalPages - 1}>›</button>
      </div>

      {/* 页码 */}
      <div className="sv-page-num">
        {currentPage === 0 ? "封面" : `${currentPage} / ${totalPages - 1}`}
        <span className="sv-hint"> · ← → 翻页</span>
      </div>
    </div>
  );
}

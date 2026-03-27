import React, { useState, useCallback } from "react";

/**
 * SearchBar — 语义搜索框
 * 输入关键词 → Embeddings 相似度排序
 */
export default function SearchBar({ onSearch, isSearching, resultCount, totalCount }) {
  const [query, setQuery] = useState("");
  const [debounceTimer, setDebounceTimer] = useState(null);

  const handleChange = useCallback((e) => {
    const val = e.target.value;
    setQuery(val);

    // 清空时重置
    if (!val.trim()) {
      onSearch("");
      return;
    }

    // 600ms 防抖
    if (debounceTimer) clearTimeout(debounceTimer);
    const timer = setTimeout(() => {
      if (val.trim().length >= 2) {
        onSearch(val.trim());
      }
    }, 600);
    setDebounceTimer(timer);
  }, [onSearch, debounceTimer]);

  return (
    <div className="search-bar">
      <div className="search-icon">🔍</div>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder="语义搜索闪卡 (基于 Embeddings)..."
        className="search-input"
      />
      {isSearching && <div className="search-spinner" />}
      {!isSearching && query.trim() && resultCount !== null && (
        <span className="search-count">
          {resultCount} / {totalCount} 相关
        </span>
      )}
      {query.trim() && (
        <button
          className="search-clear"
          onClick={() => { setQuery(""); onSearch(""); }}
        >
          ✕
        </button>
      )}
    </div>
  );
}

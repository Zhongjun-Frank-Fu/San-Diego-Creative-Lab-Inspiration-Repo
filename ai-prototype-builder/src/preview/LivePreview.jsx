import React, { useRef, useEffect } from "react";

/**
 * LivePreview — iframe 沙盒实时预览
 *
 * 将生成的 HTML 注入 iframe srcdoc，安全隔离
 */
export default function LivePreview({ html, isLoading }) {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (iframeRef.current && html) {
      iframeRef.current.srcdoc = html;
    }
  }, [html]);

  return (
    <div className="live-preview">
      <div className="preview-toolbar">
        <div className="preview-dots">
          <span className="dot-r" />
          <span className="dot-y" />
          <span className="dot-g" />
        </div>
        <span className="preview-label">
          {isLoading ? "⏳ 预览加载中..." : "实时预览"}
        </span>
        <div className="preview-actions">
          <button
            className="preview-btn"
            onClick={() => {
              const w = window.open("", "_blank");
              w.document.write(html);
              w.document.close();
            }}
            title="在新窗口打开"
          >
            ↗
          </button>
        </div>
      </div>

      <div className="preview-frame-container">
        {html ? (
          <iframe
            ref={iframeRef}
            className="preview-frame"
            sandbox="allow-scripts allow-same-origin"
            title="App Preview"
          />
        ) : (
          <div className="preview-empty">
            <div className="preview-empty-icon">🖥️</div>
            <p>输入需求后，预览将在此显示</p>
          </div>
        )}
      </div>
    </div>
  );
}

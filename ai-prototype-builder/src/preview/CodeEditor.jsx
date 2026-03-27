import React, { useRef } from "react";

/**
 * CodeEditor — 代码查看 / 编辑器
 * 简版 textarea + 行号，可编辑后触发重新预览
 */
export default function CodeEditor({ code, onChange, onDownload }) {
  const textareaRef = useRef(null);

  const lineCount = (code || "").split("\n").length;

  return (
    <div className="code-editor">
      <div className="ce-toolbar">
        <span className="ce-label">📄 生成的源代码</span>
        <div className="ce-actions">
          <span className="ce-lines">{lineCount} 行</span>
          <button className="ce-btn" onClick={() => {
            navigator.clipboard.writeText(code);
          }}>复制</button>
          <button className="ce-btn" onClick={onDownload}>下载 HTML</button>
        </div>
      </div>
      <div className="ce-body">
        <div className="ce-gutter">
          {Array.from({ length: Math.min(lineCount, 500) }, (_, i) => (
            <div key={i} className="ce-line-num">{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="ce-textarea"
          value={code}
          onChange={(e) => onChange?.(e.target.value)}
          spellCheck={false}
        />
      </div>
    </div>
  );
}

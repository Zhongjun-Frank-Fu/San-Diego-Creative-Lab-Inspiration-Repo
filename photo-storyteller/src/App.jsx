import React, { useState, useCallback } from "react";
import { setApiKey, hasApiKey } from "./api/config.js";
import { describeImages } from "./api/zai-vision.js";
import { generateStory } from "./api/zai-story.js";
import { generateCover } from "./api/zai-cover.js";
import { compressToBase64 } from "./utils/image-utils.js";
import PhotoUploader from "./components/PhotoUploader.jsx";
import StoryViewer from "./components/StoryViewer.jsx";

const STEPS = [
  { id: "upload",   label: "上传照片",   icon: "📷" },
  { id: "vision",   label: "AI 识图",    icon: "👁️" },
  { id: "story",    label: "编写故事",   icon: "✍️" },
  { id: "cover",    label: "生成封面",   icon: "🎨" },
  { id: "done",     label: "完成",       icon: "✅" },
];

const STYLES = [
  { id: "warm",     label: "🌅 温暖治愈" },
  { id: "mystery",  label: "🔮 悬疑冒险" },
  { id: "scifi",    label: "🚀 科幻想象" },
  { id: "humor",    label: "😂 幽默搞笑" },
  { id: "literary", label: "🍃 文艺清新" },
];

const STYLE_MAP = {
  warm: "温暖治愈", mystery: "悬疑冒险", scifi: "科幻想象",
  humor: "幽默搞笑", literary: "文艺清新",
};

export default function App() {
  const [apiKey, setKey] = useState(() => localStorage.getItem("zai_api_key") || "");
  const [photos, setPhotos] = useState([]);
  const [style, setStyle] = useState("warm");
  const [step, setStep] = useState(0); // 0=upload phase
  const [descriptions, setDescriptions] = useState([]);
  const [story, setStory] = useState("");
  const [storyPartial, setStoryPartial] = useState("");
  const [coverUrl, setCoverUrl] = useState(null);
  const [error, setError] = useState(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleKeyChange = (e) => {
    const key = e.target.value.trim();
    setKey(key); setApiKey(key);
    localStorage.setItem("zai_api_key", key);
  };

  if (apiKey && !hasApiKey()) setApiKey(apiKey);

  // ─── 核心 Pipeline ────────────────────────────────────

  const handleGenerate = useCallback(async () => {
    if (photos.length === 0 || isRunning) return;
    setError(null);
    setIsRunning(true);
    setDescriptions([]);
    setStory("");
    setStoryPartial("");
    setCoverUrl(null);

    try {
      // Step 1: Vision — 描述每张照片
      setStep(1);
      const compressedPhotos = await Promise.all(
        photos.map(async (p) => ({
          base64: await compressToBase64(p.file),
          filename: p.filename,
        }))
      );

      const descs = await describeImages(compressedPhotos, (idx, total, desc) => {
        setDescriptions(prev => {
          const updated = [...prev];
          updated[idx - 1] = { filename: compressedPhotos[idx - 1].filename, description: desc };
          return updated;
        });
      });
      setDescriptions(descs);

      // Step 2: Story — 编写故事 (流式)
      setStep(2);
      const fullStory = await generateStory(descs, {
        style: STYLE_MAP[style],
        onChunk: (_, full) => setStoryPartial(full),
      });
      setStory(fullStory);
      setStoryPartial("");

      // Step 3: Cover — 生成封面
      setStep(3);
      try {
        const { coverUrl: url } = await generateCover(fullStory);
        setCoverUrl(url);
      } catch {
        // 封面失败不阻塞
      }

      // Done
      setStep(4);

    } catch (err) {
      setError(err.message);
      setStep(0);
    } finally {
      setIsRunning(false);
    }
  }, [photos, style, isRunning]);

  const handleReset = () => {
    setPhotos([]); setStep(0); setDescriptions([]);
    setStory(""); setStoryPartial(""); setCoverUrl(null); setError(null);
  };

  const storyText = story || storyPartial;
  const showStory = step >= 2 && storyText;

  // ─── 导出 HTML ────────────────────────────────────────
  const handleExport = () => {
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>AI Story</title>
<style>body{font-family:serif;max-width:700px;margin:40px auto;padding:20px;line-height:1.8;color:#333}
img{max-width:100%;border-radius:8px;margin:16px 0}h1{text-align:center}hr{margin:24px 0;border:none;border-top:1px solid #ddd}</style>
</head><body><h1>📖 看图讲故事</h1>
${coverUrl ? `<img src="${coverUrl}" alt="cover">` : ""}
${storyText.split(/---+/).map(p => `<p>${p.trim()}</p>`).join("<hr>")}
<p style="text-align:center;color:#999;font-size:12px">Generated with Z.ai GLM-5 + CogView-4</p>
</body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ai-story.html";
    a.click();
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo">📖</div>
        <h1>看图讲故事</h1>
        <p>上传照片 → GLM-4.6V 识图 → GLM-5 编写故事 → CogView-4 生成封面</p>
      </header>

      {/* API Key */}
      <div className="key-bar">
        <input type="password" value={apiKey} onChange={handleKeyChange} placeholder="粘贴 Z.ai API Key..." />
        <div className="status"><div className={`dot ${apiKey ? "active" : ""}`} /><span>Z.ai</span></div>
      </div>

      {error && <div className="error-msg">❌ {error}</div>}

      {/* Progress */}
      <div className="steps-bar">
        {STEPS.map((s, i) => (
          <div key={s.id} className={`step-item ${i < step ? "done" : ""} ${i === step ? "current" : ""}`}>
            <span className="step-icon">{i < step ? "✓" : s.icon}</span>
            <span className="step-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Phase 1: Upload */}
      {step <= 1 && (
        <>
          <PhotoUploader photos={photos} onPhotosChange={setPhotos} disabled={isRunning} />

          {/* Style picker */}
          <div className="style-section">
            <label>🎭 故事风格</label>
            <div className="style-row">
              {STYLES.map(s => (
                <button
                  key={s.id}
                  className={`style-pill ${style === s.id ? "active" : ""}`}
                  onClick={() => setStyle(s.id)}
                  disabled={isRunning}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <button
            className="go-btn"
            onClick={handleGenerate}
            disabled={!hasApiKey() || photos.length === 0 || isRunning}
          >
            {isRunning ? `${STEPS[step]?.label || "处理中"}...` : "开始创作 ✨"}
          </button>
        </>
      )}

      {/* Vision results */}
      {descriptions.length > 0 && step >= 1 && step < 4 && (
        <div className="vision-results">
          <div className="vr-title">👁️ 图片识别结果</div>
          {descriptions.map((d, i) => (
            <div key={i} className="vr-item">
              <span className="vr-num">{i + 1}</span>
              <span className="vr-text">{d.description?.slice(0, 100)}...</span>
            </div>
          ))}
        </div>
      )}

      {/* Streaming story */}
      {step === 2 && storyPartial && !story && (
        <div className="streaming-story">
          <div className="ss-title">✍️ 故事编写中...</div>
          <div className="ss-text">{storyPartial}<span className="cursor" /></div>
        </div>
      )}

      {/* Final Story Viewer */}
      {showStory && step >= 3 && (
        <div className="final-section">
          <div className="final-toolbar">
            <span className="final-badge">📖 故事完成</span>
            <div className="final-actions">
              <button className="tool-btn" onClick={handleExport}>📥 导出 HTML</button>
              <button className="tool-btn" onClick={handleReset}>🔄 重新创作</button>
            </div>
          </div>
          <StoryViewer
            photos={photos}
            story={storyText}
            coverUrl={coverUrl}
            descriptions={descriptions}
          />
        </div>
      )}

      <footer className="footer">
        Build with <a href="https://trae.ai" target="_blank" rel="noreferrer">TRAE</a> &{" "}
        <a href="https://z.ai" target="_blank" rel="noreferrer">Z.ai</a> ·
        GLM-4.6V + GLM-5 + CogView-4
      </footer>
    </div>
  );
}

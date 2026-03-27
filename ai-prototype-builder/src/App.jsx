import React, { useState, useCallback } from "react";
import { setApiKey, hasApiKey } from "./api/config.js";
import { planApp } from "./builder/Planner.js";
import { generateCode } from "./builder/CodeGen.js";
import { generateLogo } from "./builder/AssetGen.js";
import LivePreview from "./preview/LivePreview.jsx";
import CodeEditor from "./preview/CodeEditor.jsx";

const STEPS = [
  { id: "plan",  label: "拆解需求", icon: "🧩" },
  { id: "code",  label: "生成代码", icon: "💻" },
  { id: "asset", label: "生成资源", icon: "🎨" },
  { id: "done",  label: "完成",     icon: "✅" },
];

const EXAMPLES = [
  "一个猫咪体重追踪器，可以记录体重、查看趋势",
  "一个待办事项清单，支持分类和优先级",
  "一个读书笔记管理器，可以添加笔记和评分",
  "一个健身打卡应用，记录运动类型和时长",
  "一个学生课程表管理工具",
  "一个个人财务记账本，分类统计收支",
];

export default function App() {
  const [apiKey, setKey] = useState(() => localStorage.getItem("zai_api_key") || "");
  const [requirement, setRequirement] = useState("");
  const [step, setStep] = useState(-1);
  const [plan, setPlan] = useState(null);
  const [code, setCode] = useState("");
  const [logoUrl, setLogoUrl] = useState(null);
  const [error, setError] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [modifyInput, setModifyInput] = useState("");

  const handleKeyChange = (e) => {
    const key = e.target.value.trim();
    setKey(key); setApiKey(key);
    localStorage.setItem("zai_api_key", key);
  };
  if (apiKey && !hasApiKey()) setApiKey(apiKey);

  // ─── 核心: 构建原型 ──────────────────────────────────

  const handleBuild = useCallback(async () => {
    if (!requirement.trim() || isRunning) return;
    setError(null);
    setIsRunning(true);
    setPlan(null);
    setCode("");
    setLogoUrl(null);

    try {
      // Step 1: 规划
      setStep(0);
      const appPlan = await planApp(requirement);
      setPlan(appPlan);

      // Step 2: 生成代码
      setStep(1);
      const html = generateCode(appPlan);
      setCode(html);

      // Step 3: 生成 Logo (不阻塞)
      setStep(2);
      try {
        const logo = await generateLogo(appPlan.layout.title, appPlan.theme.primary);
        setLogoUrl(logo);
      } catch { /* logo 失败不阻塞 */ }

      setStep(3);
    } catch (err) {
      setError(err.message);
      setStep(-1);
    } finally {
      setIsRunning(false);
    }
  }, [requirement, isRunning]);

  // ─── 迭代修改 ──────────────────────────────────────────

  const handleModify = useCallback(async () => {
    if (!modifyInput.trim() || !plan || isRunning) return;
    setIsRunning(true);
    setError(null);

    try {
      // 重新规划 (简版: 把修改需求追加到原始需求)
      setStep(0);
      const newReq = `${requirement}\n\n追加要求: ${modifyInput}`;
      const newPlan = await planApp(newReq);
      setPlan(newPlan);

      setStep(1);
      const html = generateCode(newPlan);
      setCode(html);

      setStep(3);
      setModifyInput("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  }, [modifyInput, plan, requirement, isRunning]);

  // ─── 下载 ──────────────────────────────────────────────

  const handleDownload = () => {
    const blob = new Blob([code], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${plan?.layout?.title || "prototype"}.html`;
    a.click();
  };

  const handleCodeChange = (newCode) => {
    setCode(newCode);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="logo">🛠️</div>
        <h1>AI 原型构建器</h1>
        <p>一句话描述 → GLM-5 Tool Calling 拆解 → 自动生成可运行的 React 原型</p>
      </header>

      {/* API Key */}
      <div className="key-bar">
        <input type="password" value={apiKey} onChange={handleKeyChange} placeholder="粘贴 Z.ai API Key..." />
        <div className="status"><div className={`dot ${apiKey ? "active" : ""}`} /><span>Z.ai</span></div>
      </div>

      {error && <div className="error-msg">❌ {error}</div>}

      {/* Input */}
      <div className="input-section">
        <label>💡 描述你想做的应用</label>
        <textarea
          value={requirement}
          onChange={(e) => setRequirement(e.target.value)}
          placeholder="用一句话描述你的 App，越具体越好...&#10;&#10;例如: 一个猫咪体重追踪器，可以记录体重、查看趋势"
          rows={3}
          disabled={isRunning}
        />

        {/* Example pills */}
        <div className="example-row">
          {EXAMPLES.map((ex, i) => (
            <button
              key={i}
              className="example-pill"
              onClick={() => setRequirement(ex)}
              disabled={isRunning}
            >
              {ex.slice(0, 15)}...
            </button>
          ))}
        </div>

        <button
          className="go-btn"
          onClick={handleBuild}
          disabled={!hasApiKey() || !requirement.trim() || isRunning}
        >
          {isRunning ? "构建中..." : "构建原型 ⚡"}
        </button>
      </div>

      {/* Progress */}
      {step >= 0 && (
        <div className="steps-bar">
          {STEPS.map((s, i) => (
            <div key={s.id} className={`step-item ${i < step ? "done" : ""} ${i === step ? "current" : ""}`}>
              <span className="step-icon">{i < step ? "✓" : s.icon}</span>
              <span className="step-label">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Plan summary */}
      {plan && (
        <div className="plan-summary">
          <div className="plan-header">
            <span className="plan-badge">🧩 组件计划</span>
            <span className="plan-meta">
              布局: {plan.layout.layout} · 主题: {plan.theme.primary} / {plan.theme.style}
            </span>
          </div>
          <div className="plan-chips">
            {plan.components.map((c, i) => (
              <div key={i} className="plan-chip">
                <span className="chip-type">{c.type}</span>
                <span className="chip-name">{c.name}</span>
                <span className="chip-desc">{c.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Preview + Code */}
      {code && (
        <div className="output-section">
          {/* Tab toggle */}
          <div className="tab-bar">
            <button className={`tab ${!showCode ? "active" : ""}`} onClick={() => setShowCode(false)}>
              🖥️ 预览
            </button>
            <button className={`tab ${showCode ? "active" : ""}`} onClick={() => setShowCode(true)}>
              📄 代码
            </button>
            {logoUrl && (
              <div className="logo-preview">
                <img src={logoUrl} alt="app logo" className="logo-thumb" />
              </div>
            )}
          </div>

          {showCode ? (
            <CodeEditor code={code} onChange={handleCodeChange} onDownload={handleDownload} />
          ) : (
            <LivePreview html={code} isLoading={isRunning} />
          )}

          {/* Iterate */}
          <div className="modify-bar">
            <input
              type="text"
              value={modifyInput}
              onChange={(e) => setModifyInput(e.target.value)}
              placeholder="迭代修改: 把颜色改成蓝色 / 加一个统计面板 / 改成两列布局..."
              disabled={isRunning}
              onKeyDown={(e) => e.key === "Enter" && handleModify()}
            />
            <button className="modify-btn" onClick={handleModify} disabled={!modifyInput.trim() || isRunning}>
              修改 ↻
            </button>
          </div>
        </div>
      )}

      <footer className="footer">
        Build with <a href="https://trae.ai" target="_blank" rel="noreferrer">TRAE</a> &{" "}
        <a href="https://z.ai" target="_blank" rel="noreferrer">Z.ai</a> ·
        GLM-5 Tool Calling + CogView-4
      </footer>
    </div>
  );
}

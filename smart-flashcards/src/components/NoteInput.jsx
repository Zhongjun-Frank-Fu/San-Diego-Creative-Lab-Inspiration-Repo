import React from "react";

const SAMPLE_NOTES = `Machine Learning Basics:

Supervised learning uses labeled data to train models. The model learns a mapping from inputs to outputs. Common algorithms include linear regression, decision trees, and neural networks.

Unsupervised learning finds patterns in unlabeled data. Clustering (like K-means) groups similar data points. Dimensionality reduction (like PCA) reduces feature count while preserving information.

Overfitting occurs when a model learns noise in training data and performs poorly on new data. Regularization techniques (L1, L2) help prevent overfitting by penalizing complex models. Cross-validation splits data into training and validation sets to estimate model performance.

Gradient descent is an optimization algorithm that iteratively adjusts model parameters to minimize a loss function. The learning rate controls step size — too large causes overshooting, too small causes slow convergence.`;

export default function NoteInput({ value, onChange, onSubmit, isLoading }) {
  const charCount = value.length;

  return (
    <div className="note-input">
      <div className="note-header">
        <label htmlFor="noteArea">📝 粘贴你的课堂笔记</label>
        <button
          className="sample-btn"
          onClick={() => onChange(SAMPLE_NOTES)}
          disabled={isLoading}
        >
          试试示例
        </button>
      </div>

      <textarea
        id="noteArea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"在这里粘贴你的课堂笔记、教材段落、或任何学习材料...\n\n支持中英文，GLM-5 会自动提取知识点生成闪卡。"}
        disabled={isLoading}
        rows={8}
      />

      <div className="note-footer">
        <span className="char-count">{charCount} 字</span>
        <button
          className="go-btn"
          onClick={onSubmit}
          disabled={isLoading || charCount < 20}
        >
          {isLoading ? "提取中..." : "生成闪卡 ⚡"}
        </button>
      </div>
    </div>
  );
}

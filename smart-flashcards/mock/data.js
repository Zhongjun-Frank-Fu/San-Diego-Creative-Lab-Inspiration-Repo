/**
 * mock/data.js — 预生成的闪卡数据
 */
export const MOCK_CARDS = [
  {
    id: "mock-1",
    question: "监督学习和无监督学习的核心区别是什么？",
    answer: "监督学习使用标注数据训练模型，学习输入到输出的映射。无监督学习在无标签数据中发现模式，如聚类和降维。关键区别在于训练数据是否包含已知的目标输出。",
    keywords: ["监督学习", "无监督学习", "标注数据", "聚类"],
    imageUrl: null,
    embedding: null,
  },
  {
    id: "mock-2",
    question: "什么是过拟合？如何预防？",
    answer: "过拟合是模型过度学习训练数据中的噪声，导致在新数据上表现差。预防方法包括：L1/L2 正则化、交叉验证、增加训练数据、以及使用 Dropout 等技术。",
    keywords: ["过拟合", "正则化", "交叉验证", "Dropout"],
    imageUrl: null,
    embedding: null,
  },
  {
    id: "mock-3",
    question: "梯度下降中学习率的作用是什么？",
    answer: "学习率控制每次参数更新的步长大小。学习率过大会导致震荡甚至发散，过小则收敛速度极慢。常见做法是使用学习率调度器或自适应学习率算法（如 Adam）。",
    keywords: ["梯度下降", "学习率", "Adam", "收敛"],
    imageUrl: null,
    embedding: null,
  },
  {
    id: "mock-4",
    question: "K-means 聚类算法的基本步骤是什么？",
    answer: "1) 随机初始化 K 个质心。2) 将每个数据点分配到最近的质心。3) 重新计算每个簇的质心。4) 重复步骤 2-3 直到质心不再变化或达到最大迭代次数。",
    keywords: ["K-means", "聚类", "质心", "迭代"],
    imageUrl: null,
    embedding: null,
  },
  {
    id: "mock-5",
    question: "PCA 降维的核心思想是什么？",
    answer: "PCA（主成分分析）通过找到数据方差最大的方向（主成分），将高维数据投影到低维空间。它保留了数据中最重要的信息，同时减少了特征数量，有助于可视化和降低计算成本。",
    keywords: ["PCA", "降维", "方差", "主成分"],
    imageUrl: null,
    embedding: null,
  },
];

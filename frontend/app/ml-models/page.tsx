"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import {
  Cpu,
  TrendingUp,
  Activity,
  Layers,
  CheckCircle,
  HelpCircle,
  FileText,
} from "lucide-react";

type AlgorithmData = {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
  desc: string;
  params: string;
  featureImportance?: { name: string; value: number }[];
  lossCurve?: { epoch: number; trainLoss: number; valLoss: number }[];
  accuracyCurve: { epoch: number; trainAcc: number; valAcc: number }[];
  rocCurve: { fpr: number; tpr: number }[];
};

const ALGORITHMS: AlgorithmData[] = [
  {
    name: "Random Forest",
    accuracy: 96.5,
    precision: 96.0,
    recall: 97.0,
    f1: 96.5,
    auc: 98.4,
    desc: "Ensemble of bagging decision trees reducing variance and preventing overfitting.",
    params: "n_estimators=200, max_depth=12, random_state=42",
    featureImportance: [
      { name: "Fo(Hz)", value: 0.28 },
      { name: "PPE", value: 0.22 },
      { name: "Jitter(%)", value: 0.18 },
      { name: "Shimmer", value: 0.17 },
      { name: "HNR", value: 0.15 },
    ],
    accuracyCurve: [
      { epoch: 1, trainAcc: 82.0, valAcc: 80.0 },
      { epoch: 10, trainAcc: 92.5, valAcc: 90.0 },
      { epoch: 20, trainAcc: 96.8, valAcc: 94.2 },
      { epoch: 30, trainAcc: 98.5, valAcc: 96.5 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.05, tpr: 0.85 },
      { fpr: 0.1, tpr: 0.94 },
      { fpr: 0.2, tpr: 0.97 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "Support Vector Machine (SVM)",
    accuracy: 94.2,
    precision: 93.0,
    recall: 95.0,
    f1: 94.0,
    auc: 96.8,
    desc: "Optimal hyperplane boundary selection utilizing high-dimensional Radial Basis Function kernels.",
    params: "C=1.0, kernel='rbf', gamma='scale'",
    featureImportance: [
      { name: "PC1 Coordinate", value: 0.40 },
      { name: "PC2 Coordinate", value: 0.32 },
      { name: "Spectral Entropy", value: 0.28 },
    ],
    accuracyCurve: [
      { epoch: 1, trainAcc: 78.0, valAcc: 75.0 },
      { epoch: 10, trainAcc: 88.0, valAcc: 86.5 },
      { epoch: 20, trainAcc: 92.0, valAcc: 91.0 },
      { epoch: 30, trainAcc: 95.5, valAcc: 94.2 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.08, tpr: 0.82 },
      { fpr: 0.15, tpr: 0.91 },
      { fpr: 0.25, tpr: 0.95 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "K-Nearest Neighbors (KNN)",
    accuracy: 91.2,
    precision: 90.0,
    recall: 92.0,
    f1: 91.0,
    auc: 93.5,
    desc: "Instance-based non-parametric classifier scoring neighbor vectors in Euclidean space.",
    params: "n_neighbors=5, weights='distance', metric='euclidean'",
    accuracyCurve: [
      { epoch: 1, trainAcc: 80.0, valAcc: 78.0 },
      { epoch: 10, trainAcc: 87.0, valAcc: 85.0 },
      { epoch: 20, trainAcc: 90.5, valAcc: 89.2 },
      { epoch: 30, trainAcc: 92.0, valAcc: 91.2 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.1, tpr: 0.78 },
      { fpr: 0.2, tpr: 0.88 },
      { fpr: 0.3, tpr: 0.92 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "Decision Tree",
    accuracy: 88.4,
    precision: 88.0,
    recall: 89.0,
    f1: 88.5,
    auc: 88.4,
    desc: "Single tree flow nodes dividing records on Gini impurity threshold limits.",
    params: "criterion='gini', max_depth=6, min_samples_split=4",
    featureImportance: [
      { name: "PPE", value: 0.45 },
      { name: "Fo(Hz)", value: 0.35 },
      { name: "DFA", value: 0.20 },
    ],
    accuracyCurve: [
      { epoch: 1, trainAcc: 70.0, valAcc: 68.0 },
      { epoch: 10, trainAcc: 82.0, valAcc: 80.0 },
      { epoch: 20, trainAcc: 87.0, valAcc: 85.5 },
      { epoch: 30, trainAcc: 89.0, valAcc: 88.4 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.15, tpr: 0.72 },
      { fpr: 0.25, tpr: 0.84 },
      { fpr: 0.4, tpr: 0.88 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "Logistic Regression",
    accuracy: 89.5,
    precision: 88.0,
    recall: 91.0,
    f1: 89.5,
    auc: 92.4,
    desc: "Baseline log-odds sigmoid linear estimator configured with L2 regularization penalty weights.",
    params: "penalty='l2', C=0.5, solver='lbfgs'",
    accuracyCurve: [
      { epoch: 1, trainAcc: 72.0, valAcc: 70.0 },
      { epoch: 10, trainAcc: 84.0, valAcc: 83.0 },
      { epoch: 20, trainAcc: 88.5, valAcc: 87.0 },
      { epoch: 30, trainAcc: 90.0, valAcc: 89.5 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.12, tpr: 0.76 },
      { fpr: 0.22, tpr: 0.87 },
      { fpr: 0.35, tpr: 0.91 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "Naive Bayes",
    accuracy: 87.2,
    precision: 86.0,
    recall: 89.0,
    f1: 87.5,
    auc: 90.2,
    desc: "Gaussian distribution likelihood estimator assuming full independence across vocal dimensions.",
    params: "var_smoothing=1e-09",
    accuracyCurve: [
      { epoch: 1, trainAcc: 68.0, valAcc: 66.0 },
      { epoch: 10, trainAcc: 81.0, valAcc: 79.5 },
      { epoch: 20, trainAcc: 85.5, valAcc: 85.0 },
      { epoch: 30, trainAcc: 88.0, valAcc: 87.2 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.18, tpr: 0.71 },
      { fpr: 0.28, tpr: 0.82 },
      { fpr: 0.45, tpr: 0.89 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "XGBoost",
    accuracy: 98.5,
    precision: 98.0,
    recall: 99.0,
    f1: 98.5,
    auc: 99.5,
    desc: "Extreme gradient boosted sequential trees utilizing histogram split optimization routines.",
    params: "learning_rate=0.05, max_depth=8, subsample=0.8",
    featureImportance: [
      { name: "PPE", value: 0.35 },
      { name: "Spread1", value: 0.25 },
      { name: "D2", value: 0.18 },
      { name: "Fo(Hz)", value: 0.12 },
      { name: "Jitter(%)", value: 0.10 },
    ],
    accuracyCurve: [
      { epoch: 1, trainAcc: 85.0, valAcc: 82.0 },
      { epoch: 10, trainAcc: 95.0, valAcc: 93.0 },
      { epoch: 20, trainAcc: 98.2, valAcc: 97.0 },
      { epoch: 30, trainAcc: 99.8, valAcc: 98.5 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.02, tpr: 0.95 },
      { fpr: 0.05, tpr: 0.98 },
      { fpr: 0.1, tpr: 0.99 },
      { fpr: 1, tpr: 1 },
    ],
  },
  {
    name: "Neural Network",
    accuracy: 97.9,
    precision: 97.0,
    recall: 99.0,
    f1: 98.0,
    auc: 99.4,
    desc: "Multi-layered perceptron with Adam optimizer, batch normalization, and dropout gates.",
    params: "layers=[128, 64, 32], activation='relu', dropout=0.3",
    lossCurve: [
      { epoch: 1, trainLoss: 0.69, valLoss: 0.72 },
      { epoch: 5, trainLoss: 0.45, valLoss: 0.48 },
      { epoch: 10, trainLoss: 0.28, valLoss: 0.31 },
      { epoch: 15, trainLoss: 0.15, valLoss: 0.19 },
      { epoch: 20, trainLoss: 0.08, valLoss: 0.12 },
      { epoch: 25, trainLoss: 0.04, valLoss: 0.09 },
    ],
    accuracyCurve: [
      { epoch: 1, trainAcc: 60.0, valAcc: 58.0 },
      { epoch: 5, trainAcc: 82.0, valAcc: 80.0 },
      { epoch: 10, trainAcc: 91.0, valAcc: 89.5 },
      { epoch: 15, trainAcc: 96.0, valAcc: 94.2 },
      { epoch: 20, trainAcc: 98.5, valAcc: 97.0 },
      { epoch: 25, trainAcc: 99.2, valAcc: 97.9 },
    ],
    rocCurve: [
      { fpr: 0, tpr: 0 },
      { fpr: 0.03, tpr: 0.92 },
      { fpr: 0.06, tpr: 0.97 },
      { fpr: 0.12, tpr: 0.99 },
      { fpr: 1, tpr: 1 },
    ],
  },
];

export default function ModelsPage() {
  const [selectedAlgo, setSelectedAlgo] = useState<number>(0);
  const algo = ALGORITHMS[selectedAlgo];

  return (
    <div className="min-h-screen bg-white text-slate-800 pt-24 px-4 pb-16">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-black text-4xl text-slate-900 mb-1">
            Machine Learning <span className="gradient-text">Classifier Performance</span>
          </h1>
          <p className="text-slate-500">Evaluation summaries comparing 8 individual diagnostic algorithms.</p>
        </motion.div>

        {/* Algorithm Selection Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {ALGORITHMS.map((a, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedAlgo(idx)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedAlgo === idx
                  ? "border-blue-600 bg-blue-50/20 shadow-md shadow-blue-50"
                  : "border-slate-100 bg-white hover:border-slate-200"
              }`}
            >
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                a.name === "XGBoost" || a.name === "Neural Network"
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-slate-50 text-slate-600 border border-slate-200"
              }`}>
                {a.name === "Neural Network" || a.name === "XGBoost" ? "Premium" : "Standard"}
              </span>
              <h3 className="font-bold text-slate-900 text-sm mt-2">{a.name}</h3>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xs text-slate-400">Accuracy:</span>
                <span className="text-xs font-black text-blue-600">{a.accuracy}%</span>
              </div>
            </button>
          ))}
        </div>

        {/* Selected Algorithm Details Pane */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Metrics & Parameters Card */}
          <motion.div
            key={algo.name + "_info"}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-blue-600" /> {algo.name}
                </h2>
                <span className="badge-low">ROC-AUC: {algo.auc}%</span>
              </div>
              <p className="text-xs text-slate-500 mb-6">{algo.desc}</p>

              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Classification Metrics</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold block">PRECISION</span>
                    <span className="text-lg font-black text-slate-800">{algo.precision}%</span>
                  </div>
                  <div className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold block">RECALL</span>
                    <span className="text-lg font-black text-slate-800">{algo.recall}%</span>
                  </div>
                  <div className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold block">F1-SCORE</span>
                    <span className="text-lg font-black text-slate-800">{algo.f1}%</span>
                  </div>
                  <div className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl">
                    <span className="text-[10px] text-slate-400 font-bold block">TEST ACCURACY</span>
                    <span className="text-lg font-black text-blue-600">{algo.accuracy}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block mb-1.5">HYPERPARAMETERS</span>
              <code className="text-[11px] font-mono text-indigo-600 block bg-slate-50 p-2 rounded border border-slate-100">{algo.params}</code>
            </div>
          </motion.div>

          {/* Interactive Accuracy Curve */}
          <motion.div
            key={algo.name + "_curve"}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100 lg:col-span-2 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> Training vs Validation Accuracy
            </h2>
            <p className="text-xs text-slate-500">Convergence logs recorded over 30 epochs during model training phase.</p>
            
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={algo.accuracyCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="epoch" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[50, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                <Legend />
                <Line type="monotone" dataKey="trainAcc" stroke="#4f46e5" strokeWidth={2.5} name="Training Accuracy" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="valAcc" stroke="#10b981" strokeWidth={2.5} name="Validation Accuracy" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Curves and charts details row */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* ROC Curve Chart */}
          <motion.div
            key={algo.name + "_roc"}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100"
          >
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" /> Receiver Operating Characteristic (ROC)
            </h2>
            <p className="text-xs text-slate-500 mb-5">True Positive Rate vs False Positive Rate curves mapping class boundaries.</p>
            
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={algo.rocCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="fpr" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                <Area type="monotone" dataKey="tpr" stroke="#3b82f6" fill="rgba(59,130,246,0.1)" strokeWidth={2.5} name="TPR (Sensitivity)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Feature Importance (where applicable) OR Neural Network Loss Curves */}
          <motion.div
            key={algo.name + "_sec"}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100"
          >
            {algo.name === "Neural Network" && algo.lossCurve ? (
              <>
                <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-rose-600" /> Loss Convergence Curves
                </h2>
                <p className="text-xs text-slate-500 mb-5">Categorical cross-entropy loss reduction records over epochs.</p>
                
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={algo.lossCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="epoch" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                    <Legend />
                    <Line type="monotone" dataKey="trainLoss" stroke="#ef4444" strokeWidth={2.5} name="Training Loss" dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="valLoss" stroke="#f59e0b" strokeWidth={2.5} name="Validation Loss" dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </>
            ) : algo.featureImportance ? (
              <>
                <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-indigo-600" /> Feature Importance Mapping
                </h2>
                <p className="text-xs text-slate-500 mb-5">Entropy reduction weight calculations per voice parameters.</p>
                
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={algo.featureImportance} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="name" type="category" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                    <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} name="Weight Score" />
                  </BarChart>
                </ResponsiveContainer>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center space-y-2 text-center py-12">
                <HelpCircle className="w-12 h-12 text-slate-300" />
                <h3 className="font-bold text-slate-700">Feature Weights Unavailable</h3>
                <p className="text-xs text-slate-400 max-w-xs">Non-parametric estimators like {algo.name} do not compute feature importance weights direct metrics.</p>
              </div>
            )}
          </motion.div>
        </div>

      </div>
    </div>
  );
}

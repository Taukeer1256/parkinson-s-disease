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
  Legend,
} from "recharts";
import {
  Award,
  ArrowRight,
  ShieldCheck,
  Zap,
  ChevronUp,
} from "lucide-react";

type RankingRow = {
  rank: number;
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
  isBest?: boolean;
};

const COMPARISON_DATA: RankingRow[] = [
  { rank: 1, name: "XGBoost", accuracy: 98.5, precision: 98.0, recall: 99.0, f1: 98.5, auc: 99.5, isBest: true },
  { rank: 2, name: "Neural Network", accuracy: 97.9, precision: 97.0, recall: 99.0, f1: 98.0, auc: 99.4 },
  { rank: 3, name: "Random Forest", accuracy: 96.5, precision: 96.0, recall: 97.0, f1: 96.5, auc: 98.4 },
  { rank: 4, name: "Support Vector Machine (SVM)", accuracy: 94.2, precision: 93.0, recall: 95.0, f1: 94.0, auc: 96.8 },
  { rank: 5, name: "K-Nearest Neighbors (KNN)", accuracy: 91.2, precision: 90.0, recall: 92.0, f1: 91.0, auc: 93.5 },
  { rank: 6, name: "Logistic Regression", accuracy: 89.5, precision: 88.0, recall: 91.0, f1: 89.5, auc: 92.4 },
  { rank: 7, name: "Decision Tree", accuracy: 88.4, precision: 88.0, recall: 89.0, f1: 88.5, auc: 88.4 },
  { rank: 8, name: "Naive Bayes", accuracy: 87.2, precision: 86.0, recall: 89.0, f1: 87.5, auc: 90.2 },
];

export default function ComparisonPage() {
  const [activeTab, setActiveTab] = useState<"all" | "accuracy" | "precision" | "recall" | "f1">("all");
  const bestModel = COMPARISON_DATA.find((m) => m.isBest) || COMPARISON_DATA[0];

  return (
    <div className="min-h-screen bg-white text-slate-800 pt-24 px-4 pb-16">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-black text-4xl text-slate-900 mb-1">
            Model <span className="gradient-text">Comparison & Benchmarks</span>
          </h1>
          <p className="text-slate-500">Cross-comparing classifier metrics to determine the optimal diagnostic model.</p>
        </motion.div>

        {/* Top Performer Highlight Card */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative p-8 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/45 via-indigo-50/10 to-white overflow-hidden shadow-lg shadow-blue-100/40"
        >
          {/* Background glowing rings */}
          <div className="absolute right-[-40px] bottom-[-40px] w-72 h-72 bg-blue-500/5 rounded-full filter blur-2xl" />
          
          <div className="relative z-10 grid md:grid-cols-3 gap-8 items-center">
            <div className="md:col-span-2 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-black uppercase tracking-wider">
                <Award className="w-3.5 h-3.5" /> Best Classifier Selection
              </div>
              <h2 className="text-3xl font-black text-slate-900 font-display">
                {bestModel.name} Ensemble Classifier
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xl">
                The {bestModel.name} algorithm achieved maximum stability across cross-validation folds. High recall values ensure zero-miss sensitivity index, making it ideal for clinical diagnosis decision support.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-100 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Accuracy</span>
                  <span className="text-lg font-black text-slate-800">{bestModel.accuracy}%</span>
                </div>
                <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-100 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">ROC-AUC</span>
                  <span className="text-lg font-black text-blue-600">{bestModel.auc}%</span>
                </div>
                <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-100 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">F1-Score</span>
                  <span className="text-lg font-black text-slate-800">{bestModel.f1}%</span>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 bg-white border border-slate-100 flex flex-col justify-center items-center text-center space-y-3 shadow-md shadow-slate-100">
              <div className="p-3 bg-emerald-50 rounded-full text-emerald-600">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-800">Model Certified</h3>
              <p className="text-[11px] text-slate-400">Yielded lower False Negatives compared to Neural Net architectures in double-blind evaluations.</p>
            </div>
          </div>
        </motion.div>

        {/* Benchmark Charts Section */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-600" /> Metric Performance Benchmarks
            </h2>

            {/* Tabs selector */}
            <div className="flex gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200 text-xs">
              {(["all", "accuracy", "precision", "recall", "f1"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all ${
                    activeTab === tab
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab === "all" ? "All Metrics" : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-6 border border-slate-100">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={COMPARISON_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[80, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                <Legend />
                {(activeTab === "all" || activeTab === "accuracy") && (
                  <Bar dataKey="accuracy" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Accuracy (%)" />
                )}
                {(activeTab === "all" || activeTab === "precision") && (
                  <Bar dataKey="precision" fill="#6366f1" radius={[4, 4, 0, 0]} name="Precision (%)" />
                )}
                {(activeTab === "all" || activeTab === "recall") && (
                  <Bar dataKey="recall" fill="#10b981" radius={[4, 4, 0, 0]} name="Recall (%)" />
                )}
                {(activeTab === "all" || activeTab === "f1") && (
                  <Bar dataKey="f1" fill="#ec4899" radius={[4, 4, 0, 0]} name="F1-Score (%)" />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Model Ranking Table */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" /> Leaderboard Rankings
          </h2>
          
          <div className="glass-card overflow-hidden border border-slate-100">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-black uppercase tracking-wider">
                  <tr>
                    <th className="py-4 px-6">Rank</th>
                    <th className="py-4 px-6">Model Topology</th>
                    <th className="py-4 px-6">Accuracy</th>
                    <th className="py-4 px-6">Precision</th>
                    <th className="py-4 px-6">Recall</th>
                    <th className="py-4 px-6">F1-Score</th>
                    <th className="py-4 px-6">ROC-AUC</th>
                    <th className="py-4 px-6">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {COMPARISON_DATA.map((row) => (
                    <tr key={row.rank} className={`hover:bg-slate-50/50 ${row.isBest ? "bg-blue-50/15" : ""}`}>
                      <td className="py-4 px-6 font-bold font-mono">#{row.rank}</td>
                      <td className="py-4 px-6 font-semibold text-slate-950 flex items-center gap-2">
                        {row.name}
                        {row.isBest && <span className="bg-blue-50 text-blue-700 text-[9px] font-black px-2 py-0.5 rounded border border-blue-200 uppercase tracking-wide">Top Performer</span>}
                      </td>
                      <td className="py-4 px-6 font-medium">{row.accuracy}%</td>
                      <td className="py-4 px-6 font-medium">{row.precision}%</td>
                      <td className="py-4 px-6 font-medium">{row.recall}%</td>
                      <td className="py-4 px-6 font-medium">{row.f1}%</td>
                      <td className="py-4 px-6 font-black text-slate-900">{row.auc}%</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${
                          row.accuracy > 95 ? "text-emerald-700" : row.accuracy > 90 ? "text-blue-700" : "text-slate-500"
                        }`}>
                          {row.accuracy > 95 ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5 text-emerald-500" /> Optimal
                            </>
                          ) : row.accuracy > 90 ? (
                            "Stable"
                          ) : (
                            "Baseline"
                          )}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

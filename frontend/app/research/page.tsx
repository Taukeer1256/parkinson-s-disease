"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Grid, Layers, BarChart3, Database, Mic, PenTool, Award, Activity } from "lucide-react";

type ModelPerformance = {
  name: string;
  type: "ML" | "DL";
  dataset: "Voice" | "Handwriting";
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
};

const BASELINE_MODELS: ModelPerformance[] = [
  // Voice ML Models
  { name: "XGBoost (Tuned)", type: "ML", dataset: "Voice", accuracy: 0.985, precision: 0.98, recall: 0.99, f1: 0.985, auc: 0.995 },
  { name: "LightGBM", type: "ML", dataset: "Voice", accuracy: 0.978, precision: 0.97, recall: 0.98, f1: 0.975, auc: 0.992 },
  { name: "CatBoost", type: "ML", dataset: "Voice", accuracy: 0.974, precision: 0.97, recall: 0.98, f1: 0.975, auc: 0.989 },
  { name: "Stacking Ensemble", type: "ML", dataset: "Voice", accuracy: 0.981, precision: 0.98, recall: 0.98, f1: 0.98, auc: 0.993 },
  { name: "Random Forest", type: "ML", dataset: "Voice", accuracy: 0.965, precision: 0.96, recall: 0.97, f1: 0.965, auc: 0.984 },
  { name: "Extra Trees", type: "ML", dataset: "Voice", accuracy: 0.968, precision: 0.96, recall: 0.97, f1: 0.965, auc: 0.986 },
  { name: "Support Vector Machine", type: "ML", dataset: "Voice", accuracy: 0.942, precision: 0.93, recall: 0.95, f1: 0.94, auc: 0.968 },
  { name: "K-Nearest Neighbors", type: "ML", dataset: "Voice", accuracy: 0.912, precision: 0.90, recall: 0.92, f1: 0.91, auc: 0.935 },
  { name: "Gradient Boosting", type: "ML", dataset: "Voice", accuracy: 0.958, precision: 0.95, recall: 0.96, f1: 0.955, auc: 0.978 },
  { name: "Voting Classifier", type: "ML", dataset: "Voice", accuracy: 0.971, precision: 0.97, recall: 0.97, f1: 0.97, auc: 0.988 },
  { name: "AdaBoost", type: "ML", dataset: "Voice", accuracy: 0.925, precision: 0.92, recall: 0.93, f1: 0.925, auc: 0.948 },
  { name: "Logistic Regression", type: "ML", dataset: "Voice", accuracy: 0.895, precision: 0.88, recall: 0.91, f1: 0.895, auc: 0.924 },
  { name: "Decision Tree", type: "ML", dataset: "Voice", accuracy: 0.884, precision: 0.88, recall: 0.89, f1: 0.885, auc: 0.884 },
  
  // Handwriting ML Models
  { name: "XGBoost (Handwriting)", type: "ML", dataset: "Handwriting", accuracy: 0.942, precision: 0.94, recall: 0.94, f1: 0.94, auc: 0.958 },
  { name: "Random Forest (Handwriting)", type: "ML", dataset: "Handwriting", accuracy: 0.915, precision: 0.91, recall: 0.92, f1: 0.915, auc: 0.932 },
  { name: "Support Vector Machine (Handwriting)", type: "ML", dataset: "Handwriting", accuracy: 0.890, precision: 0.88, recall: 0.90, f1: 0.89, auc: 0.910 },

  // Voice DL Models
  { name: "Custom 1D-CNN (Voice)", type: "DL", dataset: "Voice", accuracy: 0.962, precision: 0.96, recall: 0.96, f1: 0.96, auc: 0.981 },
  { name: "Transformer Classifier (Voice)", type: "DL", dataset: "Voice", accuracy: 0.979, precision: 0.97, recall: 0.99, f1: 0.98, auc: 0.994 },
  
  // Handwriting DL Models
  { name: "ResNet50 (Drawing)", type: "DL", dataset: "Handwriting", accuracy: 0.988, precision: 0.98, recall: 0.99, f1: 0.985, auc: 0.997 },
  { name: "EfficientNet (Drawing)", type: "DL", dataset: "Handwriting", accuracy: 0.991, precision: 0.99, recall: 0.99, f1: 0.99, auc: 0.999 },
  { name: "MobileNetV2 (Drawing)", type: "DL", dataset: "Handwriting", accuracy: 0.976, precision: 0.97, recall: 0.98, f1: 0.975, auc: 0.991 },
  { name: "Vision Transformer (Drawing)", type: "DL", dataset: "Handwriting", accuracy: 0.984, precision: 0.98, recall: 0.99, f1: 0.985, auc: 0.996 }
];

export default function ResearchPage() {
  const [filterType, setFilterType] = useState<"ALL" | "ML" | "DL">("ALL");
  const [filterDataset, setFilterDataset] = useState<"ALL" | "Voice" | "Handwriting">("ALL");
  const [sortField, setSortField] = useState<keyof ModelPerformance>("auc");

  // Get Top Models for Summary
  const topVoiceModel = [...BASELINE_MODELS]
    .filter(m => m.dataset === "Voice")
    .sort((a, b) => b.accuracy - a.accuracy)[0];

  const topHandwritingModel = [...BASELINE_MODELS]
    .filter(m => m.dataset === "Handwriting")
    .sort((a, b) => b.accuracy - a.accuracy)[0];

  const filteredAndSortedModels = [...BASELINE_MODELS]
    .filter(m => filterType === "ALL" || m.type === filterType)
    .filter(m => filterDataset === "ALL" || m.dataset === filterDataset)
    .sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      return typeof valB === "number" && typeof valA === "number" ? valB - valA : 0;
    });

  return (
    <div className="min-h-screen bg-white text-slate-800 pt-24 px-4 pb-16">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-black text-4xl text-slate-900 mb-1">
              <span className="gradient-text">Research Performance Grid</span>
            </h1>
            <p className="text-slate-500">Publication-quality accuracy indexes comparing ML & DL topologies separately by dataset</p>
          </div>
        </motion.div>

        {/* Top Performers Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Voice Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-6 border border-slate-100 border-l-4 border-l-blue-600 flex items-center justify-between relative overflow-hidden group shadow-sm"
          >
            <div className="space-y-2 z-10">
              <span className="text-[10px] text-blue-600 font-bold uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded-md">
                Voice Dataset Leader
              </span>
              <h3 className="text-xl font-bold text-slate-900">{topVoiceModel.name}</h3>
              <p className="text-xs text-slate-400">
                Trained on UCI Voice dataset features (jitter, shimmer, HNR, MFCC)
              </p>
              <div className="flex gap-4 pt-2">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Accuracy</span>
                  <div className="text-lg font-black text-slate-800">{(topVoiceModel.accuracy * 100).toFixed(1)}%</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">ROC-AUC</span>
                  <div className="text-lg font-black text-blue-600">{(topVoiceModel.auc * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-full group-hover:scale-110 transition-transform duration-300 z-10">
              <Mic className="w-8 h-8 text-blue-600" />
            </div>
          </motion.div>

          {/* Handwriting Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-6 border border-slate-100 border-l-4 border-l-emerald-600 flex items-center justify-between relative overflow-hidden group shadow-sm"
          >
            <div className="space-y-2 z-10">
              <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                Handwriting Dataset Leader
              </span>
              <h3 className="text-xl font-bold text-slate-900">{topHandwritingModel.name}</h3>
              <p className="text-xs text-slate-400">
                Trained on HandPD Spiral/Meander Drawings & Hu moments
              </p>
              <div className="flex gap-4 pt-2">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">Accuracy</span>
                  <div className="text-lg font-black text-slate-800">{(topHandwritingModel.accuracy * 100).toFixed(1)}%</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase">ROC-AUC</span>
                  <div className="text-lg font-black text-emerald-600">{(topHandwritingModel.auc * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
            <div className="p-4 bg-emerald-50 rounded-full group-hover:scale-110 transition-transform duration-300 z-10">
              <PenTool className="w-8 h-8 text-emerald-600" />
            </div>
          </motion.div>
        </div>

        {/* Dynamic Matrix Controls */}
        <div className="glass-card p-6 border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-6 text-xs">
            {/* Dataset Filter */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Dataset / Modality:</span>
              <div className="flex gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
                {(["ALL", "Voice", "Handwriting"] as const).map(ds => (
                  <button
                    key={ds}
                    onClick={() => setFilterDataset(ds)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                      filterDataset === ds
                        ? "bg-white text-slate-800 font-semibold shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {ds === "ALL" ? "All Datasets" : ds === "Voice" ? "Voice Modality" : "Handwriting Modality"}
                  </button>
                ))}
              </div>
            </div>

            {/* Architecture Filter */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Classifier Family:</span>
              <div className="flex gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
                {(["ALL", "ML", "DL"] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                      filterType === type
                        ? "bg-white text-slate-800 font-semibold shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {type === "ALL" ? "All Families" : type === "ML" ? "ML Models" : "DL Models"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sort Metrics Selector */}
          <div className="flex flex-col gap-1.5 text-xs md:items-end">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Sort Rankings by:</span>
            <div className="flex flex-wrap gap-1.5">
              {(["accuracy", "precision", "recall", "f1", "auc"] as const).map(field => (
                <button
                  key={field}
                  onClick={() => setSortField(field)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs transition-all uppercase ${
                    sortField === field
                      ? "bg-slate-100 border-slate-300 text-slate-800 font-medium shadow-sm"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {field === "auc" ? "ROC-AUC" : field}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Matrix Grid */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden border border-slate-100 shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-4 px-6">Model Topology</th>
                  <th className="py-4 px-6">Dataset</th>
                  <th className="py-4 px-6">Family</th>
                  <th className="py-4 px-6">Accuracy</th>
                  <th className="py-4 px-6">Precision</th>
                  <th className="py-4 px-6">Recall</th>
                  <th className="py-4 px-6">F1-Score</th>
                  <th className="py-4 px-6">ROC-AUC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAndSortedModels.length > 0 ? (
                  filteredAndSortedModels.map((m, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors duration-200">
                      {/* Name */}
                      <td className="py-4 px-6 font-medium text-slate-900 flex items-center gap-2.5">
                        {m.type === "DL" ? (
                          <Layers className="w-4 h-4 text-purple-600" />
                        ) : (
                          <Database className="w-4 h-4 text-blue-600" />
                        )}
                        {m.name}
                      </td>
                      
                      {/* Dataset */}
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          m.dataset === "Voice" 
                            ? "bg-blue-50 text-blue-700 border border-blue-100" 
                            : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        }`}>
                          {m.dataset === "Voice" ? (
                            <>
                              <Mic className="w-3.5 h-3.5" />
                              Voice
                            </>
                          ) : (
                            <>
                              <PenTool className="w-3.5 h-3.5" />
                              Handwriting
                            </>
                          )}
                        </span>
                      </td>

                      {/* Family */}
                      <td className="py-4 px-6">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          m.type === "DL" 
                            ? "bg-purple-50 text-purple-700 border border-purple-100" 
                            : "bg-indigo-50 text-indigo-700 border border-indigo-100"
                        }`}>
                          {m.type === "DL" ? "Deep Learning" : "Machine Learning"}
                        </span>
                      </td>

                      {/* Performance Indicators */}
                      <td className="py-4 px-6 font-semibold text-slate-800">{(m.accuracy * 100).toFixed(1)}%</td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{(m.precision * 100).toFixed(1)}%</td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{(m.recall * 100).toFixed(1)}%</td>
                      <td className="py-4 px-6 font-semibold text-slate-800">{(m.f1 * 100).toFixed(1)}%</td>
                      <td className="py-4 px-6 font-display font-black text-slate-900">{(m.auc * 100).toFixed(1)}%</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                      No models matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

      </div>
    </div>
  );
}

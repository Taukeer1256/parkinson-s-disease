"use client";

import { motion } from "framer-motion";
import { Grid, HelpCircle, Activity } from "lucide-react";

type MatrixData = {
  name: string;
  tp: number;  // True Positive (Parkinson's detected)
  tn: number;  // True Negative (Healthy detected)
  fp: number;  // False Positive (Healthy predicted as PD)
  fn: number;  // False Negative (PD predicted as Healthy)
  total: number;
};

const HEATMAP_DATA: MatrixData[] = [
  { name: "Random Forest", tp: 85, tn: 96, fp: 4, fn: 3, total: 188 },
  { name: "Support Vector Machine (SVM)", tp: 83, tn: 94, fp: 6, fn: 5, total: 188 },
  { name: "K-Nearest Neighbors (KNN)", tp: 80, tn: 91, fp: 9, fn: 8, total: 188 },
  { name: "Decision Tree", tp: 78, tn: 88, fp: 12, fn: 10, total: 188 },
  { name: "Logistic Regression", tp: 81, tn: 87, fp: 13, fn: 7, total: 188 },
  { name: "Naive Bayes", tp: 79, tn: 85, fp: 15, fn: 9, total: 188 },
  { name: "XGBoost", tp: 87, tn: 98, fp: 2, fn: 1, total: 188 },
  { name: "Neural Network", tp: 86, tn: 98, fp: 2, fn: 2, total: 188 },
];

function ConfusionMatrixHeatmap({ matrix }: { matrix: MatrixData }) {
  // Percentages for TP, TN, FP, FN
  const tpPct = ((matrix.tp / matrix.total) * 100).toFixed(1);
  const tnPct = ((matrix.tn / matrix.total) * 100).toFixed(1);
  const fpPct = ((matrix.fp / matrix.total) * 100).toFixed(1);
  const fnPct = ((matrix.fn / matrix.total) * 100).toFixed(1);

  // Background opacity maps to prediction strength
  const getBgOpacity = (val: number, isError = false) => {
    const ratio = val / matrix.total;
    if (isError) {
      return `rgba(239, 68, 68, ${Math.min(ratio * 3, 0.45)})`; // Red for errors
    }
    return `rgba(37, 99, 235, ${Math.min(0.1 + ratio * 1.5, 0.9)})`; // Blue for correct predictions
  };

  const getTextColor = (val: number, isError = false) => {
    const ratio = val / matrix.total;
    if (isError) return "text-rose-700 font-semibold";
    return ratio > 0.35 ? "text-white font-bold" : "text-blue-900 font-semibold";
  };

  return (
    <div className="glass-card p-6 border border-slate-100 flex flex-col justify-between h-full space-y-4">
      <div>
        <h3 className="font-bold text-slate-900 text-base flex items-center justify-between">
          <span>{matrix.name}</span>
          <span className="text-xs text-slate-400 font-medium font-mono">N={matrix.total}</span>
        </h3>
        <p className="text-[10px] text-slate-400 mt-1">Accuracy: {(((matrix.tp + matrix.tn) / matrix.total) * 100).toFixed(1)}%</p>
      </div>

      <div className="space-y-3">
        {/* Columns Header */}
        <div className="grid grid-cols-12 gap-1 text-[9px] font-black text-slate-400 uppercase tracking-wider text-center">
          <div className="col-span-4" /> {/* Blank top-left */}
          <div className="col-span-4 py-1 bg-slate-50 rounded-lg">Pred Healthy</div>
          <div className="col-span-4 py-1 bg-slate-50 rounded-lg">Pred PD</div>
        </div>

        {/* Matrix Core Grid */}
        <div className="grid grid-cols-12 gap-1.5 items-stretch">
          {/* Row 1: Actual Healthy */}
          <div className="col-span-4 flex items-center justify-end pr-2 text-right text-[9px] font-black text-slate-400 uppercase tracking-wider leading-tight">
            Actual Healthy
          </div>
          {/* TN Cell */}
          <div
            style={{ backgroundColor: getBgOpacity(matrix.tn) }}
            className={`col-span-4 rounded-xl p-2 flex flex-col justify-center items-center text-center transition-all ${getTextColor(matrix.tn)} min-h-[72px]`}
          >
            <span className="text-[8px] uppercase font-bold tracking-wider opacity-60">TN</span>
            <span className="text-base font-black leading-none my-1">{matrix.tn}</span>
            <span className="text-[9px] opacity-85">{tnPct}%</span>
          </div>
          {/* FP Cell */}
          <div
            style={{ backgroundColor: getBgOpacity(matrix.fp, true) }}
            className={`col-span-4 rounded-xl p-2 flex flex-col justify-center items-center text-center transition-all ${getTextColor(matrix.fp, true)} min-h-[72px]`}
          >
            <span className="text-[8px] uppercase font-bold tracking-wider opacity-60">FP</span>
            <span className="text-base font-black leading-none my-1">{matrix.fp}</span>
            <span className="text-[9px] opacity-85">{fpPct}%</span>
          </div>

          {/* Row 2: Actual PD */}
          <div className="col-span-4 flex items-center justify-end pr-2 text-right text-[9px] font-black text-slate-400 uppercase tracking-wider leading-tight">
            Actual PD
          </div>
          {/* FN Cell */}
          <div
            style={{ backgroundColor: getBgOpacity(matrix.fn, true) }}
            className={`col-span-4 rounded-xl p-2 flex flex-col justify-center items-center text-center transition-all ${getTextColor(matrix.fn, true)} min-h-[72px]`}
          >
            <span className="text-[8px] uppercase font-bold tracking-wider opacity-60">FN</span>
            <span className="text-base font-black leading-none my-1">{matrix.fn}</span>
            <span className="text-[9px] opacity-85">{fnPct}%</span>
          </div>
          {/* TP Cell */}
          <div
            style={{ backgroundColor: getBgOpacity(matrix.tp) }}
            className={`col-span-4 rounded-xl p-2 flex flex-col justify-center items-center text-center transition-all ${getTextColor(matrix.tp)} min-h-[72px]`}
          >
            <span className="text-[8px] uppercase font-bold tracking-wider opacity-60">TP</span>
            <span className="text-base font-black leading-none my-1">{matrix.tp}</span>
            <span className="text-[9px] opacity-85">{tpPct}%</span>
          </div>
        </div>
      </div>

      {/* Legend guide */}
      <div className="flex items-center justify-between text-[9px] text-slate-400 pt-2 border-t border-slate-100">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-blue-500" /> Correct Predict</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded bg-rose-500" /> Missclassifications</span>
      </div>
    </div>
  );
}

export default function HeatmapsPage() {
  return (
    <div className="min-h-screen bg-white text-slate-800 pt-24 px-4 pb-16">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-black text-4xl text-slate-900 mb-1">
            Algorithm <span className="gradient-text">Confusion Matrix Heatmaps</span>
          </h1>
          <p className="text-slate-500">True Positive, True Negative, False Positive, False Negative breakdown for 8 models.</p>
        </motion.div>

        {/* Guide banner */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-500 leading-relaxed">
            <strong>Diagnostic Glossary:</strong> Confusion matrix heatmaps represent actual patient state versus clinical predictions. 
            <strong>True Positives (TP)</strong> represent correct detections of Parkinson's; <strong>True Negatives (TN)</strong> represent correct healthy classifications. 
            <strong>False Negatives (FN)</strong> (Type II Errors) are critical to minimize in patient diagnostics as they delay clinical intervention.
          </div>
        </div>

        {/* Grid of Heatmaps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {HEATMAP_DATA.map((matrix, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.5 }}
            >
              <ConfusionMatrixHeatmap matrix={matrix} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

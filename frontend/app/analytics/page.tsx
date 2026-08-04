"use client";

import { motion } from "framer-motion";
import { BarChart3, TrendingUp, ShieldCheck, Database } from "lucide-react";
import ModelComparison from "@/components/charts/ModelComparison";
import ROCCurve from "@/components/charts/ROCCurve";
import ConfusionMatrix from "@/components/charts/ConfusionMatrix";

export default function AnalyticsPage() {
  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Research Paper Benchmarks (Tables V, VI, VII, VIII)</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">
            Model Benchmarks & Performance Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Comprehensive side-by-side evaluation of 13 Classical ML Models and 6 Deep Learning Architectures.
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-4 border border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Top Fusion Accuracy</span>
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-display">99.3%</span>
          </div>
          <div className="glass-card p-4 border border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Top ROC-AUC</span>
            <span className="text-2xl font-black text-blue-600 dark:text-blue-400 font-display">99.9%</span>
          </div>
          <div className="glass-card p-4 border border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Best Image Model</span>
            <span className="text-2xl font-black text-purple-600 dark:text-purple-400 font-display">99.1%</span>
            <span className="text-[10px] text-slate-400 block">EfficientNet-B0</span>
          </div>
          <div className="glass-card p-4 border border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Best Voice Model</span>
            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-display">98.5%</span>
            <span className="text-[10px] text-slate-400 block">XGBoost (SMOTE)</span>
          </div>
        </div>

        {/* Model Comparison Bar Chart */}
        <ModelComparison />

        {/* ROC Curve & Confusion Matrix */}
        <div className="grid md:grid-cols-2 gap-6">
          <ROCCurve />
          <ConfusionMatrix />
        </div>

      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, Sparkles, CheckCircle2, Info, ArrowRight } from "lucide-react";
import SHAPWaterfall from "@/components/charts/SHAPWaterfall";
import FeatureImportance from "@/components/charts/FeatureImportance";

const MOCK_LIME_RULES = [
  { condition: "spread1 > -4.50", weight: +0.28, effect: "Supports Parkinson's Diagnosis" },
  { condition: "PPE > 0.35", weight: +0.22, effect: "Supports Parkinson's Diagnosis" },
  { condition: "RPDE > 0.58", weight: +0.18, effect: "Supports Parkinson's Diagnosis" },
  { condition: "HNR <= 18.2 dB", weight: +0.14, effect: "Supports Parkinson's Diagnosis" },
  { condition: "shimmer_local <= 0.022", weight: -0.09, effect: "Opposes Parkinson's (Healthy)" },
  { condition: "fo_mean > 165 Hz", weight: -0.05, effect: "Opposes Parkinson's (Healthy)" },
];

export default function XaiPage() {
  const [activeTab, setActiveTab] = useState("shap");

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-100 dark:border-amber-800 text-amber-600 dark:text-amber-400 text-xs font-semibold">
            <Eye className="w-3.5 h-3.5" />
            <span>Clinical Transparency & Interpretability (Paper Section X)</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">
            Explainable AI (XAI) Suite
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Transparent attribution using SHAP TreeExplainer, LIME local decision rules, and PyTorch GradCAM saliency overlays.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center justify-center gap-2">
          {[
            { id: "shap", label: "SHAP Feature Attribution" },
            { id: "lime", label: "LIME Decision Rules" },
            { id: "gradcam", label: "GradCAM Spatial Heatmaps" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === t.id
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: SHAP */}
        {activeTab === "shap" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <SHAPWaterfall />
            <FeatureImportance />
          </motion.div>
        )}

        {/* Tab 2: LIME */}
        {activeTab === "lime" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">LIME Local Surrogates</h3>
              <p className="text-xs text-slate-400">Local linear approximation conditions explaining sample outcome</p>
            </div>

            <div className="space-y-3 pt-2">
              {MOCK_LIME_RULES.map((rule, idx) => {
                const isPos = rule.weight > 0;
                return (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{rule.condition}</span>
                    <div className="flex items-center gap-3">
                      <span className={`font-bold ${isPos ? "text-rose-600" : "text-emerald-600"}`}>
                        {isPos ? "+" : ""}{rule.weight.toFixed(2)}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isPos ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                      }`}>
                        {rule.effect}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Tab 3: GradCAM */}
        {activeTab === "gradcam" && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">GradCAM Saliency Maps</h3>
              <p className="text-xs text-slate-400">Convolutional layer activation heatmaps highlighting motor tremor irregularity regions</p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              EfficientNet-B0 final conv layer gradients pinpoint sharp corners and stroke irregularities in spiral drawings where Parkinsonian micro-tremor is concentrated.
            </div>
          </motion.div>
        )}

      </div>
    </main>
  );
}

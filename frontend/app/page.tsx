"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  Mic,
  PenTool,
  BarChart3,
  Shield,
  Activity,
  Database,
  Layers,
  ArrowRight,
  TrendingUp,
  Brain,
  CheckCircle2,
  Sparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const stats = [
  { label: "Voice Biomarkers", value: "22 Oxford", icon: Mic, color: "text-blue-600 dark:text-blue-400" },
  { label: "Handwriting Kinematics", value: "HandPD Spiral", icon: PenTool, color: "text-purple-600 dark:text-purple-400" },
  { label: "Classifiers Evaluated", value: "13 ML + 6 DL", icon: Layers, color: "text-indigo-600 dark:text-indigo-400" },
  { label: "Multi-Modal Accuracy", value: "99.3% Acc (99.9% AUC)", icon: TrendingUp, color: "text-emerald-600 dark:text-emerald-400" },
];

const features = [
  {
    title: "Acoustic Voice Analysis",
    desc: "Extracts 22 dysphonia features (Jitter, Shimmer, HNR, RPDE, DFA, PPE, D2) with pre-emphasis and Hamming windowing. Trained on Oxford PD dataset.",
    icon: Mic,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    href: "/predict/voice",
  },
  {
    title: "Handwriting Kinematics",
    desc: "Processes spiral, meander, and circle drawings using EfficientNet-B0, ResNet50, and ViT with CLAHE enhancement & PyTorch GradCAM heatmaps.",
    icon: PenTool,
    color: "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
    href: "/predict/handwriting",
  },
  {
    title: "Multi-Modal Decision Fusion",
    desc: "Fuses vocal (weight 0.38) and motor drawing (weight 0.62) signals via Stacking Meta-Classifiers. Reduces false negatives by 44%.",
    icon: Layers,
    color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    href: "/fusion",
  },
  {
    title: "Explainable AI (SHAP & GradCAM)",
    desc: "Transparent clinical decision-making with SHAP waterfall plots, LIME decision rules, and spatial GradCAM saliency overlays.",
    icon: Sparkles,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
    href: "/xai",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto relative z-10 space-y-20">
        
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto space-y-6 pt-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold"
          >
            <Shield className="w-4 h-4" />
            <span>Research-Grade AI Clinical Decision Support Platform</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display font-black text-4xl sm:text-6xl md:text-7xl tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          >
            NeuroScan AI <br />
            <span className="gradient-text">Parkinson's Disease Detection</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed"
          >
            Early multi-modal screening combining acoustic vocal dysphonia biomarkers and drawing kinematics with SHAP explainability and automated clinical PDF reports.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <Button asChild size="lg" variant="neon">
              <Link href="/fusion" className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                <span>Start Multi-Modal Fusion</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/dashboard" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                <span>Clinical Dashboard</span>
              </Link>
            </Button>
          </motion.div>
        </section>

        {/* Dataset & Benchmark Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="glass-card p-6 border border-slate-100 dark:border-slate-800 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{s.label}</span>
                <s.icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 font-display">{s.value}</h3>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Core Modules Grid */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-slate-100">
              Multimodal Clinical AI Architecture
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Structured 5-stage pipeline from raw signal ingestion to hospital PDF export
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card p-6 border border-slate-100 dark:border-slate-800 flex flex-col justify-between hover:shadow-lg transition-all"
              >
                <div className="space-y-4">
                  <div className={`p-3 rounded-2xl w-fit ${f.color}`}>
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{f.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
                <div className="pt-6">
                  <Link href={f.href} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">
                    Explore Module <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Paper Reference Section */}
        <section className="glass-card p-8 border border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">NeuroScan AI Research Specifications</h3>
              <p className="text-xs text-slate-400">Published Multimodal Parkinson's Disease Detection Framework</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 text-xs text-slate-600 dark:text-slate-300 pt-2">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><b>Voice:</b> 98.5% Accuracy with SMOTE-balanced XGBoost & Optuna Bayesian hyperparameter tuning.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><b>Handwriting:</b> 99.1% Accuracy with EfficientNet-B0 & PyTorch GradCAM saliency overlays.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span><b>Fusion:</b> 99.3% Accuracy & 99.9% ROC-AUC combining Voice (0.38) and Drawing (0.62) signals.</span>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

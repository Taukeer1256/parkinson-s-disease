"use client";

import { motion } from "framer-motion";
import { Brain, Mic, PenTool, Layers, ShieldCheck, Activity, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <Brain className="w-3.5 h-3.5" />
            <span>Clinical Background & Methodology</span>
          </motion.div>

          <h1 className="text-3xl sm:text-5xl font-black font-display text-slate-900 dark:text-slate-100">
            About Parkinson's Disease & NeuroScan AI
          </h1>
          <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Understanding the physiological biomarkers, motor decay patterns, and the 5-stage AI pipeline driving high-precision screening.
          </p>
        </div>

        {/* Section 1: What is Parkinson's */}
        <section className="glass-card p-8 border border-slate-100 dark:border-slate-800 space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">The Clinical Challenge</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Parkinson's disease (PD) is a progressive neurodegenerative disorder affecting over 10 million people worldwide.
            By the time clinical motor symptoms (tremors, rigidity, bradykinesia) visibly manifest, approximately 60–80% of dopamine-producing neurons in the substantia nigra have already degenerated.
            Because no single objective blood test exists, early screening using non-invasive vocal acoustic biomarkers and digital handwriting kinematics is critical.
          </p>
        </section>

        {/* Section 2: Biomarkers */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 w-fit">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Vocal Dysphonia Biomarkers</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Up to 90% of PD patients experience vocal dysfunction. NeuroScan AI extracts 22 dysphonia features including pitch variation (Jitter), amplitude perturbation (Shimmer), Harmonics-to-Noise Ratio (HNR), and non-linear dynamics (RPDE, DFA, PPE, D2).
            </p>
          </div>

          <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 w-fit">
              <PenTool className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Micrographia & Kinematics</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Micrographia (abnormally small or cramped handwriting) and micro-tremors during spiral/meander sketching serve as early motor indicators. Analyzed via EfficientNet-B0 and ResNet50 with GradCAM heatmap localization.
            </p>
          </div>
        </div>

        {/* Section 3: 5-Stage Pipeline */}
        <section className="glass-card p-8 border border-slate-100 dark:border-slate-800 space-y-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">The 5-Stage NeuroScan AI Pipeline</h2>

          <div className="space-y-4">
            {[
              { step: "Stage 1", title: "Multimodal Ingestion", desc: "Dual ingestion of sustained vowel audio (.wav/.mp3) and digitizer drawing images (spiral/meander)." },
              { step: "Stage 2", title: "Preprocessing & Normalization", desc: "Audio pre-emphasis filtering (α=0.97) + CLAHE image contrast enhancement & gamma correction (γ=1.2)." },
              { step: "Stage 3", title: "Feature Extraction & Model Inference", desc: "22 Oxford dysphonia biomarkers + 9 kinematic features evaluated across 13 ML & 6 DL models." },
              { step: "Stage 4", title: "Explainable AI (XAI)", desc: "SHAP waterfall plots, LIME decision rules, and PyTorch GradCAM saliency overlays." },
              { step: "Stage 5", title: "Multi-Modal Decision Fusion & PDF Export", desc: "Weighted Average (Voice 0.38 / Image 0.62) producing 99.3% accuracy & hospital-style PDF exports." },
            ].map((s, idx) => (
              <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-950/80 px-2.5 py-1 rounded-lg shrink-0">{s.step}</span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="text-center pt-4">
          <Button asChild size="lg" variant="neon">
            <Link href="/fusion" className="flex items-center gap-2">
              <span>Run Multi-Modal Diagnostic Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Layers, Loader2, Zap, FileText } from "lucide-react";
import Link from "next/link";
import VoiceUploader from "@/components/upload/VoiceUploader";
import HandwritingUploader from "@/components/upload/HandwritingUploader";
import { Button } from "@/components/ui/button";
import { predictMultiModal } from "@/lib/api";
import PredictionProbability from "@/components/charts/PredictionProbability";

export function FusionContent() {
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [drawingFile, setDrawingFile] = useState<File | null>(null);
  const [fusionMethod, setFusionMethod] = useState("weighted_average");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFusionPredict = async () => {
    if (!voiceFile || !drawingFile) return;
    setLoading(true);
    setError(null);
    try {
      const data = await predictMultiModal(voiceFile, drawingFile, fusionMethod);
      setResult(data);
    } catch (e: any) {
      const msg = e.response?.data?.detail || e.message || "Unknown error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <Layers className="w-3.5 h-3.5" />
            <span>Multi-Modal Fusion Engine (Paper Section XIV)</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">
            Voice &amp; Handwriting Decision Support Fusion
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Combines vocal dysphonia (38% weight) and drawing kinematics (62% weight) to achieve 99.3% accuracy and 99.9% ROC-AUC.
          </p>
        </div>

        {/* Fusion Strategy Toggle & Uploaders */}
        <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Fusion Strategy</h3>
              <p className="text-xs text-slate-400">Select ensemble aggregation methodology</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFusionMethod("weighted_average")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  fusionMethod === "weighted_average"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                Weighted Average (0.38 / 0.62)
              </button>
              <button
                onClick={() => setFusionMethod("meta_classifier")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  fusionMethod === "meta_classifier"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                Meta-Stacking Classifier
              </button>
            </div>
          </div>

          {/* Side by side uploaders */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 block mb-2">1. Vocal Audio Input</span>
              <VoiceUploader onFileSelect={(f) => setVoiceFile(f)} isLoading={loading} />
            </div>
            <div>
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400 block mb-2">2. Drawing Image Input</span>
              <HandwritingUploader onFileSelect={(f) => setDrawingFile(f)} isLoading={loading} />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              onClick={handleFusionPredict}
              disabled={!voiceFile || !drawingFile || loading}
              size="lg"
              variant="neon"
              className="w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Running Multi-Modal Fusion Engine...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Run Multi-Modal Fusion Analysis
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/30 px-5 py-4 text-sm text-red-700 dark:text-red-300">
            <span className="font-bold">Analysis failed: </span>{error}
            <p className="text-xs mt-1 text-red-500 dark:text-red-400">
              Ensure both files are valid and the backend is reachable. Handwriting analysis may take up to 60 seconds.
            </p>
          </div>
        )}

        {/* Results */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <PredictionProbability
                probability={result.probability}
                prediction={result.prediction}
                riskLevel={result.risk_level}
                confidence={result.confidence}
              />

              <div className="md:col-span-2 space-y-4">
                <div className="glass-card p-6 border border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3">Fusion Breakdown &amp; Weights</h3>
                  <div className="grid sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/50 rounded-xl border border-blue-100 dark:border-blue-800">
                      <span className="text-[10px] uppercase font-bold text-blue-600 block">Voice Modality (38%)</span>
                      <span className="text-base font-bold text-slate-800 dark:text-slate-200">{result.individual_predictions?.voice?.prediction}</span>
                      <span className="text-xs text-slate-500 block">Prob: {(result.individual_predictions?.voice?.probability * 100).toFixed(1)}%</span>
                    </div>

                    <div className="p-3 bg-purple-50 dark:bg-purple-950/50 rounded-xl border border-purple-100 dark:border-purple-800">
                      <span className="text-[10px] uppercase font-bold text-purple-600 block">Handwriting Modality (62%)</span>
                      <span className="text-base font-bold text-slate-800 dark:text-slate-200">{result.individual_predictions?.handwriting?.prediction}</span>
                      <span className="text-xs text-slate-500 block">Prob: {(result.individual_predictions?.handwriting?.probability * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button asChild variant="outline">
                    <Link href={`/report?id=${result.prediction_id || 1}`}>
                      <FileText className="w-4 h-4 mr-2 text-blue-600" />
                      Generate Clinical PDF Report
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </div>
    </main>
  );
}

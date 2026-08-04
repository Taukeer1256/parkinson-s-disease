"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mic, Loader2, BarChart3, CheckCircle2, ShieldAlert, Sparkles } from "lucide-react";
import VoiceUploader from "@/components/upload/VoiceUploader";
import { Button } from "@/components/ui/button";
import { predictVoice } from "@/lib/api";
import VoiceBiomarkersCard from "@/components/cards/VoiceBiomarkersCard";
import SHAPWaterfall from "@/components/charts/SHAPWaterfall";
import PredictionProbability from "@/components/charts/PredictionProbability";

export default function VoicePredictPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handlePredict = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const data = await predictVoice(file, true);
      setResult(data);
    } catch (e: any) {
      alert("Voice analysis failed: " + (e.response?.data?.detail || e.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <Mic className="w-3.5 h-3.5" />
            <span>Oxford Voice Biomarker Pipeline (22 Features)</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">
            Acoustic Voice Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Upload sustained vowel sound recordings to extract 22 dysphonia features and run XGBoost inference with SHAP feature attributions.
          </p>
        </div>

        {/* Upload & Controls */}
        <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
          <VoiceUploader onFileSelect={(f) => setFile(f)} isLoading={loading} />

          <div className="flex justify-end pt-2">
            <Button
              onClick={handlePredict}
              disabled={!file || loading}
              size="lg"
              variant="neon"
              className="w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Extracting 22 Biomarkers & Running XGBoost...
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analyze Voice Recording
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Results View */}
        {result && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <PredictionProbability
                probability={result.probability}
                prediction={result.prediction}
                riskLevel={result.risk_level}
                confidence={result.confidence}
              />
              <div className="md:col-span-2">
                <VoiceBiomarkersCard
                  fo={result.features?.fo_mean || 188.2}
                  jitter={result.features?.jitter_percent || 0.0035}
                  shimmer={result.features?.shimmer_local || 0.018}
                  hnr={result.features?.hnr || 26.4}
                />
              </div>
            </div>

            {/* SHAP Waterfall Chart */}
            {result.shap_values && (
              <SHAPWaterfall data={result.shap_values} baseValue={0.50} />
            )}
          </motion.div>
        )}

      </div>
    </main>
  );
}

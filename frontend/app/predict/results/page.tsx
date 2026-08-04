"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ShieldCheck, ShieldAlert, ArrowRight, Printer, Upload, FileAudio, ImageIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type FusionResult = {
  prediction: string;
  probability: number;
  confidence: number;
  risk_level: string;
  prediction_id?: number;
  individual_predictions: {
    voice: { prediction: string; probability: number; confidence: number };
    handwriting: { prediction: string; probability: number; confidence: number };
  };
  fusion_details: { method: string; weights: { voice: number; handwriting: number } };
  processing_time_ms: number;
};

export default function PredictionResultsPage() {
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [drawingFile, setDrawingFile] = useState<File | null>(null);
  const [fusionMethod, setFusionMethod] = useState<"weighted_average" | "meta_classifier">("weighted_average");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FusionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePredict = async () => {
    if (!voiceFile || !drawingFile) {
      setError("Please select both vocal and drawing files to run multi-modal fusion.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("voice_file", voiceFile);
      form.append("drawing_file", drawingFile);
      
      const { data } = await axios.post<FusionResult>(
        `${API_URL}/api/v1/predict/multi-modal?fusion_method=${fusionMethod}`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setResult(data);
      // Cache latest prediction
      sessionStorage.setItem("latest_fusion_result", JSON.stringify(data));
    } catch (err: any) {
      setError(err.message || "Diagnostic fusion failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cached = sessionStorage.getItem("latest_fusion_result");
    if (cached) {
      try {
        setResult(JSON.parse(cached));
      } catch {
        // Ignored
      }
    }
  }, []);

  return (
    <div className="min-h-screen pt-24 px-4 pb-16">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2">
          <h1 className="font-display font-black text-4xl text-white">Multi-Modal AI Fusion</h1>
          <p className="text-sm text-muted-foreground">Clinical stacking meta-classification orchestrator</p>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6">
          
          {/* Inputs Ingestion Panel */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-6 lg:col-span-2 space-y-5 h-fit">
            <h2 className="font-semibold text-white text-lg">Diagnostics Ingestion</h2>

            {/* Vocal Upload */}
            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Voice Recording (.wav, .mp3)</span>
              <label className="flex items-center gap-3 p-4 border border-white/5 bg-white/1 hover:bg-white/3 transition-all rounded-2xl cursor-pointer">
                <input type="file" accept="audio/*" className="hidden" onChange={(e) => setVoiceFile(e.target.files?.[0] || null)} />
                <FileAudio className="w-6 h-6 text-blue-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white truncate font-medium">{voiceFile ? voiceFile.name : "Select Voice Sample"}</p>
                  <p className="text-[10px] text-muted-foreground">Microphone streams or audio files</p>
                </div>
              </label>
            </div>

            {/* Drawing Upload */}
            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Motor Drawing (.png, .jpg)</span>
              <label className="flex items-center gap-3 p-4 border border-white/5 bg-white/1 hover:bg-white/3 transition-all rounded-2xl cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setDrawingFile(e.target.files?.[0] || null)} />
                <ImageIcon className="w-6 h-6 text-purple-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-white truncate font-medium">{drawingFile ? drawingFile.name : "Select Drawing Image"}</p>
                  <p className="text-[10px] text-muted-foreground">Spirals or Meanders images</p>
                </div>
              </label>
            </div>

            {/* Algorithm Switch */}
            <div className="space-y-2">
              <span className="text-xs uppercase font-bold tracking-wider text-muted-foreground">Fusion Algorithm</span>
              <div className="grid grid-cols-2 gap-2">
                {(["weighted_average", "meta_classifier"] as const).map(method => (
                  <button
                    key={method}
                    onClick={() => setFusionMethod(method)}
                    className={`py-2 rounded-xl text-[10px] font-semibold uppercase tracking-wider transition-all duration-200 border ${
                      fusionMethod === method
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 border-transparent text-white shadow-lg"
                        : "border-white/5 text-muted-foreground hover:bg-white/5"
                    }`}
                  >
                    {method.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Predict Button */}
            <button
              onClick={handlePredict}
              disabled={!voiceFile || !drawingFile || loading}
              className="btn-neon w-full flex items-center justify-center gap-2 text-xs py-3.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
              {loading ? "Fusing Modalities..." : "Synthesize Fused Diagnosis"}
            </button>

            {error && (
              <div className="p-3 text-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl">
                {error}
              </div>
            )}
          </motion.div>

          {/* Combined Diagnostics Results View */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-3 h-full">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="glass-card p-8 border border-white/5 bg-white/2 rounded-3xl space-y-6 h-full flex flex-col justify-between"
                >
                  
                  {/* Status Indicator */}
                  <div className="flex flex-col items-center text-center space-y-4">
                    <div className={`p-4 rounded-full ${
                      result.prediction.includes("Detected") 
                        ? "bg-rose-500/10 text-rose-400 shadow-lg shadow-rose-500/10" 
                        : "bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10"
                    }`}>
                      {result.prediction.includes("Detected") ? <ShieldAlert className="w-10 h-10" /> : <ShieldCheck className="w-10 h-10" />}
                    </div>
                    
                    <div className="space-y-1">
                      <h2 className={`font-display font-black text-2xl ${result.prediction.includes("Detected") ? "text-rose-400" : "text-emerald-400"}`}>
                        {result.prediction}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Diagnostic Certainty: <strong>{(result.confidence * 100).toFixed(1)}%</strong> • Risk: <strong>{result.risk_level}</strong>
                      </p>
                    </div>
                  </div>

                  {/* Fusion Probability bar */}
                  <div className="space-y-2 border-t border-b border-white/5 py-4">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Healthy</span>
                      <span className="font-mono text-white">Parkinson's Risk Index: {(result.probability * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${result.probability > 0.5 ? "bg-gradient-to-r from-amber-500 to-rose-500" : "bg-gradient-to-r from-emerald-500 to-teal-500"}`}
                        style={{ width: `${result.probability * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Individual pathways details */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 border border-white/5 bg-white/1 rounded-2xl space-y-2 text-xs">
                      <span className="text-muted-foreground uppercase font-bold tracking-wider">Modality A: Vocal Biomarkers</span>
                      <div className="flex justify-between mt-1"><span className="text-muted-foreground">Classification:</span><span className="font-semibold text-white">{result.individual_predictions.voice.prediction}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Probability:</span><span className="font-mono text-white">{(result.individual_predictions.voice.probability * 100).toFixed(0)}%</span></div>
                    </div>

                    <div className="p-4 border border-white/5 bg-white/1 rounded-2xl space-y-2 text-xs">
                      <span className="text-muted-foreground uppercase font-bold tracking-wider">Modality B: Motor Drawings</span>
                      <div className="flex justify-between mt-1"><span className="text-muted-foreground">Classification:</span><span className="font-semibold text-white">{result.individual_predictions.handwriting.prediction}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Probability:</span><span className="font-mono text-white">{(result.individual_predictions.handwriting.probability * 100).toFixed(0)}%</span></div>
                    </div>
                  </div>

                  {/* Stacking Classifier details */}
                  <div className="flex justify-between items-center text-[10px] text-muted-foreground bg-white/3 p-3 rounded-xl">
                    <span>Fusion Method: <strong>{result.fusion_details.method}</strong></span>
                    <span>Processed in <strong>{result.processing_time_ms.toFixed(0)}ms</strong></span>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Link 
                      href={result.prediction_id ? `/report/pdf/${result.prediction_id}` : "/report/pdf/demo"}
                      className="btn-neon flex items-center justify-center gap-2 text-xs font-semibold px-4 py-3.5 flex-1"
                    >
                      <Printer className="w-4 h-4" /> Download Medical PDF Report
                    </Link>
                    <Link 
                      href="/xai"
                      className="px-4 py-3.5 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 text-white/80 hover:text-white transition-all text-xs font-semibold flex items-center justify-center gap-2 flex-1"
                    >
                      Examine XAI charts <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card p-6 h-full flex flex-col items-center justify-center gap-4 text-center border border-white/5 bg-white/2 rounded-3xl"
                >
                  <div className="p-6 rounded-2xl bg-white/3">
                    <Activity className="w-12 h-12 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground">Upload both vocal recordings and motor handwriting drawings on the left to run dynamic multi-modal AI Stacking diagnostics.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

        </div>

      </div>
    </div>
  );
}

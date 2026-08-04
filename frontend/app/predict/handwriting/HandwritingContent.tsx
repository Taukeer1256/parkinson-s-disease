"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PenTool, Loader2, BarChart3, Eye } from "lucide-react";
import HandwritingUploader from "@/components/upload/HandwritingUploader";
import { Button } from "@/components/ui/button";
import { predictHandwriting } from "@/lib/api";
import HandwritingResultCard from "@/components/cards/HandwritingResultCard";
import PredictionProbability from "@/components/charts/PredictionProbability";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function HandwritingContent() {
  const [file, setFile] = useState<File | null>(null);
  const [drawingType, setDrawingType] = useState("spiral");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handlePredict = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const data = await predictHandwriting(file, drawingType);
      setResult(data);
    } catch (e: any) {
      alert("Handwriting analysis failed: " + (e.response?.data?.detail || e.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 border border-purple-100 dark:border-purple-800 text-purple-600 dark:text-purple-400 text-xs font-semibold">
            <PenTool className="w-3.5 h-3.5" />
            <span>HandPD Dataset &amp; CLAHE Preprocessing Pipeline</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">
            Handwriting Kinematic Analysis
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Upload spiral, meander, or circle drawing images to evaluate motor tremor decay with EfficientNet-B0 &amp; GradCAM saliency overlays.
          </p>
        </div>

        {/* Upload & Controls */}
        <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Select Drawing Task:</span>
            <div className="flex items-center gap-2">
              {["spiral", "meander", "circle"].map((t) => (
                <button
                  key={t}
                  onClick={() => setDrawingType(t)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                    drawingType === t
                      ? "bg-purple-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <HandwritingUploader onFileSelect={(f) => setFile(f)} isLoading={loading} />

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
                  Preprocessing Image &amp; Generating GradCAM...
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analyze Drawing Kinematics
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
                <HandwritingResultCard
                  drawingType={result.drawing_type || drawingType}
                  contourArea={result.features?.contour_area}
                  edgeDensity={result.features?.edge_density}
                />
              </div>
            </div>

            {/* GradCAM Visualization Display */}
            {result.gradcam && (
              <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Eye className="w-4 h-4 text-purple-600" />
                    GradCAM Diagnostic Saliency Heatmap
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Spatial Attention Map</span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block mb-2">Original Drawing Image</span>
                    <img src={file ? URL.createObjectURL(file) : ""} alt="Original" className="w-full h-56 object-contain rounded-xl border border-slate-200 bg-white" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block mb-2">GradCAM Heatmap Overlay</span>
                    <img src={`${API_URL}${result.gradcam.web_url}`} alt="GradCAM Overlay" className="w-full h-56 object-contain rounded-xl border border-slate-200 bg-white" />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

      </div>
    </main>
  );
}

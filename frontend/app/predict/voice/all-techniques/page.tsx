"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Upload,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Loader2,
  FileAudio,
  Activity,
  Zap,
} from "lucide-react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type TechniqueResult = {
  prediction: string;
  probability: number;
  confidence: number;
  risk_level: "Low" | "Medium" | "High";
  error?: string;
};

type AllTechniquesResponse = {
  techniques: Record<string, TechniqueResult>;
  techniques_info: {
    machine_learning?: string[];
    deep_learning?: string[];
    count: number;
  };
  feature_count: number;
  processing_time_ms: number;
  model_version: string;
  audio_filename: string;
};

const riskConfig = {
  Low: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    icon: CheckCircle,
  },
  Medium: {
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    icon: AlertTriangle,
  },
  High: {
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
    icon: XCircle,
  },
};

export default function VoiceAllTechniquesPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AllTechniquesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith("audio/")) {
      setFile(dropped);
      setResult(null);
      setError(null);
    }
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunks.current = [];
      mr.ondataavailable = (e) => audioChunks.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: "audio/wav" });
        setFile(new File([blob], "recording.wav", { type: "audio/wav" }));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorder.current = mr;
      setRecording(true);
    } catch {
      setError("Microphone access denied. Please allow microphone permission.");
    }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setRecording(false);
  };

  const predict = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await axios.post<AllTechniquesResponse>(
        `${API_URL}/api/v1/predict/voice/all-techniques`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      setResult(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Prediction failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const getPdCount = () => {
    if (!result) return 0;
    return Object.values(result.techniques).filter(
      (t) => t.prediction === "Parkinson's Detected",
    ).length;
  };

  const getHealthyCount = () => {
    if (!result) return 0;
    return Object.values(result.techniques).filter(
      (t) => t.prediction === "Healthy",
    ).length;
  };

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex p-4 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 mb-5 shadow-lg shadow-blue-500/30">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-display font-black text-4xl text-white mb-3">
            Voice Analysis — All Techniques
          </h1>
          <p className="text-muted-foreground">
            Analyze voice with 13 ML + 5 DL techniques for comprehensive
            Parkinson's detection.
            <br />
            <span className="text-sm text-blue-400 font-semibold">
              18 Different Algorithms Running in Parallel
            </span>
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Upload / Record Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="glass-card p-6 flex flex-col gap-5 h-fit">
              <h2 className="font-semibold text-white text-lg">Audio Input</h2>

              {/* Drop Zone */}
              <div
                className={`upload-zone ${dragging ? "dragging" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    setFile(e.target.files?.[0] || null);
                    setResult(null);
                  }}
                />
                {file ? (
                  <div className="flex flex-col items-center gap-2 text-blue-400">
                    <FileAudio className="w-10 h-10" />
                    <p className="font-medium text-white text-sm">
                      {file.name}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3 text-muted-foreground">
                    <Upload className="w-10 h-10" />
                    <p className="font-medium text-sm">Drop audio here</p>
                    <p className="text-xs">WAV, MP3, OGG, FLAC</p>
                  </div>
                )}
              </div>

              {/* Recording */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground mb-3">
                  — or record —
                </p>
                {!recording ? (
                  <button
                    onClick={startRecording}
                    className="btn-neon w-full flex items-center justify-center gap-2 text-xs py-2.5"
                  >
                    <Mic className="w-4 h-4" />
                    Record
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="btn-neon w-full flex items-center justify-center gap-2 text-xs py-2.5 bg-rose-600/40 hover:bg-rose-600/60 border-rose-500"
                  >
                    <MicOff className="w-4 h-4 animate-pulse" />
                    Stop
                  </button>
                )}
              </div>

              {/* Analyze Button */}
              <button
                onClick={predict}
                disabled={!file || loading}
                className="btn-neon w-full flex items-center justify-center gap-2 py-3 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Activity className="w-4 h-4" />
                )}
                {loading ? "Analyzing..." : "Analyze All 18 Techniques"}
              </button>

              {error && (
                <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg">
                  {error}
                </div>
              )}
            </div>
          </motion.div>

          {/* Results Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="lg:col-span-3"
          >
            <AnimatePresence mode="wait">
              {loading ? (
                <div className="glass-card p-8 flex items-center justify-center h-96">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-400" />
                    <p className="text-white font-semibold">
                      Running 18 Techniques...
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Extracting features and running inference
                    </p>
                  </div>
                </div>
              ) : result ? (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-3 gap-4">
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card p-4 text-center"
                    >
                      <p className="text-xs text-muted-foreground mb-2 uppercase font-bold">
                        Total Techniques
                      </p>
                      <p className="text-3xl font-black text-blue-400">
                        {result.techniques_info.count}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Running in parallel
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 }}
                      className="glass-card p-4 text-center"
                    >
                      <p className="text-xs text-muted-foreground mb-2 uppercase font-bold">
                        PD Detected
                      </p>
                      <p className="text-3xl font-black text-rose-400">
                        {getPdCount()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        algorithms agree
                      </p>
                    </motion.div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="glass-card p-4 text-center"
                    >
                      <p className="text-xs text-muted-foreground mb-2 uppercase font-bold">
                        Healthy
                      </p>
                      <p className="text-3xl font-black text-emerald-400">
                        {getHealthyCount()}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        algorithms agree
                      </p>
                    </motion.div>
                  </div>

                  {/* ML Techniques */}
                  {result.techniques_info.machine_learning && (
                    <div className="glass-card p-6">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                        Machine Learning Models (13)
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {result.techniques_info.machine_learning.map(
                          (technique, idx) => {
                            const res = result.techniques[technique];
                            if (!res) return null;
                            const risk = riskConfig[res.risk_level];
                            const RiskIcon = risk?.icon;
                            return (
                              <motion.div
                                key={technique}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.02 }}
                                className={`p-4 rounded-lg border ${risk?.border} ${risk?.bg}`}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div>
                                    <p className="text-sm font-semibold text-white">
                                      {technique}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {res.prediction}
                                    </p>
                                  </div>
                                  {RiskIcon && (
                                    <RiskIcon
                                      className={`w-5 h-5 ${risk?.color}`}
                                    />
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                                    <div
                                      className={`h-full ${res.probability > 0.7 ? "bg-rose-500" : res.probability > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`}
                                      style={{
                                        width: `${res.probability * 100}%`,
                                      }}
                                    ></div>
                                  </div>
                                  <span className="text-xs font-bold text-white min-w-12">
                                    {(res.probability * 100).toFixed(0)}%
                                  </span>
                                </div>
                              </motion.div>
                            );
                          },
                        )}
                      </div>
                    </div>
                  )}

                  {/* DL Techniques */}
                  {result.techniques_info.deep_learning && (
                    <div className="glass-card p-6">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                        Deep Learning Models (5)
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {result.techniques_info.deep_learning.map(
                          (technique, idx) => {
                            const res = result.techniques[technique];
                            if (!res) return null;
                            const risk = riskConfig[res.risk_level];
                            const RiskIcon = risk?.icon;
                            return (
                              <motion.div
                                key={technique}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.02 }}
                                className={`p-4 rounded-lg border ${risk?.border} ${risk?.bg}`}
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div>
                                    <p className="text-sm font-semibold text-white">
                                      {technique}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {res.prediction}
                                    </p>
                                  </div>
                                  {RiskIcon && (
                                    <RiskIcon
                                      className={`w-5 h-5 ${risk?.color}`}
                                    />
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                                    <div
                                      className={`h-full ${res.probability > 0.7 ? "bg-rose-500" : res.probability > 0.5 ? "bg-amber-500" : "bg-emerald-500"}`}
                                      style={{
                                        width: `${res.probability * 100}%`,
                                      }}
                                    ></div>
                                  </div>
                                  <span className="text-xs font-bold text-white min-w-12">
                                    {(res.probability * 100).toFixed(0)}%
                                  </span>
                                </div>
                              </motion.div>
                            );
                          },
                        )}
                      </div>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="glass-card p-4 bg-white/2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Features Extracted: {result.feature_count}</span>
                    <span>
                      Processing Time: {result.processing_time_ms.toFixed(0)}ms
                    </span>
                  </div>
                </div>
              ) : (
                <div className="glass-card p-12 text-center h-96 flex items-center justify-center">
                  <div>
                    <Mic className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-30" />
                    <p className="text-muted-foreground">
                      Upload or record audio to begin analysis
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  LineChart,
  Line,
} from "recharts";
import {
  Database,
  Trash2,
  Filter,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  Sliders,
  Sparkles,
  Image as ImageIcon,
  Workflow,
  RotateCw,
} from "lucide-react";

// Mock raw dataset records
const MOCK_RAW_ROWS = [
  { id: "P001", jitter: 0.0078, shimmer: 0.056, hnr: 21.4, status: "PD" },
  { id: "P002", jitter: 0.0032, shimmer: 0.021, hnr: 26.8, status: "Healthy" },
  { id: "P003", jitter: 0.0091, shimmer: null, hnr: 18.2, status: "PD" },
  { id: "P004", jitter: 0.0045, shimmer: 0.035, hnr: 24.1, status: "Healthy" },
  { id: "P005", jitter: 0.0062, shimmer: 0.048, hnr: 20.9, status: "PD" },
];

// Missing values count per feature
const MOCK_MISSING_DATA = [
  { feature: "Fo(Hz)", missingRate: 2.1 },
  { feature: "Fhi(Hz)", missingRate: 4.5 },
  { feature: "Flo(Hz)", missingRate: 0.0 },
  { feature: "Jitter(%)", missingRate: 1.2 },
  { feature: "Shimmer", missingRate: 5.6 },
  { feature: "HNR", missingRate: 0.8 },
];

// Density distribution for voice feature (Fo)
const MOCK_DISTRIBUTION = [
  { val: 90, healthy: 0.01, pd: 0.00 },
  { val: 110, healthy: 0.03, pd: 0.08 },
  { val: 130, healthy: 0.06, pd: 0.15 },
  { val: 150, healthy: 0.12, pd: 0.22 },
  { val: 170, healthy: 0.25, pd: 0.18 },
  { val: 190, healthy: 0.21, pd: 0.09 },
  { val: 210, healthy: 0.14, pd: 0.03 },
  { val: 230, healthy: 0.08, pd: 0.01 },
  { val: 250, healthy: 0.02, pd: 0.00 },
];

// Feature scaling (Before vs After Min-Max Normalization)
const MOCK_SCALING_BEFORE = [
  { index: 1, raw: 119.992, norm: 0.23 },
  { index: 2, raw: 122.404, norm: 0.25 },
  { index: 3, raw: 242.884, norm: 0.96 },
  { index: 4, raw: 110.639, norm: 0.18 },
  { index: 5, raw: 98.802, norm: 0.11 },
  { index: 6, raw: 248.813, norm: 1.00 },
];

type DrawingType = "spiral" | "circle" | "meander";
type ProcessingStage = "original" | "grayscale" | "equalize" | "gamma" | "contrast" | "brightness" | "clahe";

export default function PreprocessingPage() {
  const [activeStep, setActiveStep] = useState(0);

  // Preprocessing stages states for each drawing
  const [spiralStage, setSpiralStage] = useState<ProcessingStage>("original");
  const [circleStage, setCircleStage] = useState<ProcessingStage>("original");
  const [meanderStage, setMeanderStage] = useState<ProcessingStage>("original");

  const steps = [
    { title: "Raw Data Loading", desc: "Acoustic CSV file ingestion & validation" },
    { title: "Data Cleaning", desc: "KNN Imputation, duplicate filtering, noise reduction" },
    { title: "Feature Scaling", desc: "Min-Max normalization & standardization" },
    { title: "Feature Selection", desc: "SelectKBest F-score scoring & variance thresholding" },
  ];

  const drawingStages: { id: ProcessingStage; label: string }[] = [
    { id: "original", label: "Original" },
    { id: "grayscale", label: "Grayscale" },
    { id: "equalize", label: "Histogram Equalization" },
    { id: "gamma", label: "Gamma Correction" },
    { id: "contrast", label: "Contrast" },
    { id: "brightness", label: "Brightness" },
    { id: "clahe", label: "CLAHE (Sharp)" },
  ];

  // Helper to get CSS style filters for each stage simulator
  const getFilterStyle = (stage: ProcessingStage) => {
    switch (stage) {
      case "grayscale":
        return { filter: "grayscale(1) contrast(1)" };
      case "equalize":
        return { filter: "grayscale(1) contrast(2) brightness(0.9)" };
      case "gamma":
        return { filter: "grayscale(1) contrast(1.1) brightness(1.4)" };
      case "contrast":
        return { filter: "contrast(2.2)" };
      case "brightness":
        return { filter: "brightness(1.5)" };
      case "clahe":
        return { filter: "grayscale(1) contrast(2.5) saturate(0) sepia(0.05) brightness(1.05)" };
      default:
        return { filter: "none" };
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 pt-24 px-4 pb-16">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display font-black text-4xl text-slate-900 mb-1">
            Data <span className="gradient-text">Preprocessing & Computer Vision</span>
          </h1>
          <p className="text-slate-500">Pipeline sequence from raw signal ingestion and handwriting CLAHE scaling to model inputs.</p>
        </motion.div>

        {/* ─── Workflow Proposed Methodology Diagram (Fig. 2) ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border border-slate-100"
        >
          <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Workflow className="w-5 h-5 text-blue-600" /> Proposed Multi-Modal Methodology Flowchart
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Methodology flowchart mapping NewHandPD dataset ingestion, image preprocessing steps, and EfficientNet feature maps to the ensemble classifier.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Input Modalities Card */}
            <div className="lg:col-span-3 bg-slate-50/50 border border-slate-100 p-4 rounded-2xl space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">1. Input Dataset</h3>
              <div className="space-y-3">
                <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-3">
                  <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><RotateCw className="w-4 h-4" /></span>
                  <div className="text-[11px]">
                    <span className="font-bold text-slate-800 block">NewHandPD Dataset</span>
                    <span className="text-slate-400">Spiral & Meander drawings</span>
                  </div>
                </div>
                <div className="bg-white border border-slate-100 p-2.5 rounded-xl flex items-center gap-3">
                  <span className="p-1.5 bg-purple-50 text-purple-600 rounded-lg"><Database className="w-4 h-4" /></span>
                  <div className="text-[11px]">
                    <span className="font-bold text-slate-800 block">Patient Vocal Logs</span>
                    <span className="text-slate-400">22 Acoustic properties</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex lg:col-span-1 justify-center">
              <ArrowRight className="w-5 h-5 text-slate-300" />
            </div>

            {/* Image Preprocessing Card */}
            <div className="lg:col-span-4 bg-slate-50/50 border border-slate-100 p-4 rounded-2xl space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">2. Image Preprocessing</h3>
              <div className="space-y-2">
                <div className="bg-white border border-slate-100 p-3 rounded-xl">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-slate-800">CLAHE + Gamma Correction</span>
                    <span className="bg-blue-50 text-blue-600 text-[9px] font-bold px-1.5 py-0.5 rounded">CV Process</span>
                  </div>
                  <p className="text-[10px] text-slate-400">Normalizes illumination variances and sharpens stroke details to extract robust contours.</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white border border-slate-100 p-2 rounded-xl text-center">
                    <span className="text-[9px] font-bold text-slate-800">Augmentation</span>
                    <span className="text-[9px] text-slate-400 block">Rotation / Scale</span>
                  </div>
                  <div className="bg-white border border-slate-100 p-2 rounded-xl text-center">
                    <span className="text-[9px] font-bold text-slate-800">Data Splitting</span>
                    <span className="text-[9px] text-slate-400 block">80% Train / 20% Test</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex lg:col-span-1 justify-center">
              <ArrowRight className="w-5 h-5 text-slate-300" />
            </div>

            {/* Neural Feature Map & Ensemble Card */}
            <div className="lg:col-span-3 bg-slate-50/50 border border-slate-100 p-4 rounded-2xl space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">3. CNN Feature Maps</h3>
              <div className="bg-white border border-slate-100 p-3 rounded-xl space-y-2">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-bold text-slate-800">EfficientNet-B3 Maps</span>
                  <span className="font-mono text-purple-600">Grid Activations</span>
                </div>
                {/* Simulated Neural Feature Activation Grid */}
                <div className="grid grid-cols-5 gap-1">
                  {Array.from({ length: 15 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-3 rounded-sm"
                      style={{
                        backgroundColor: `rgb(${Math.sin(idx) * 80 + 100}, ${Math.cos(idx) * 80 + 100}, ${Math.sin(idx * 2) * 50 + 200})`,
                        opacity: 0.45 + (idx % 3) * 0.25,
                      }}
                    />
                  ))}
                </div>
                <p className="text-[9px] text-slate-400 leading-tight">Extracts deep spatial activation layers feeding classification weights.</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ─── Preprocessing Steps Image Simulator (Fig. 3) ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 border border-slate-100 space-y-6"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-indigo-600" /> Interactive Image Preprocessing Stage Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Select stages to view patient drawing transformations (Spiral, Circle, Meander) under clinical computer vision kernels.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            
            {/* 1. Spiral Drawing Card */}
            <div className="bg-slate-50/50 border border-slate-100 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Spiral Patient Drawing</h3>
                <span className="text-[9px] uppercase font-mono bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded">Modality A</span>
              </div>
              
              {/* Simulated Drawing Viewport */}
              <div className="bg-white border border-slate-200 rounded-xl h-44 flex items-center justify-center p-4 relative overflow-hidden transition-all shadow-sm">
                <svg viewBox="0 0 100 100" className="w-32 h-32 stroke-blue-700 stroke-[1.8] fill-none transition-all duration-300" style={getFilterStyle(spiralStage)}>
                  <path d="M 50,50 A 2,2 0 0,0 48,50 A 4,4 0 0,0 52,50 A 6,6 0 0,0 46,50 A 9,9 0 0,0 55,50 A 12,12 0 0,0 42,50 A 16,16 0 0,0 60,50 A 20,20 0 0,0 36,50 A 25,25 0 0,0 66,50 A 30,30 0 0,0 28,50 A 35,35 0 0,0 72,50" />
                </svg>
              </div>

              {/* Steps selection dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Select Kernel Stage:</label>
                <select
                  value={spiralStage}
                  onChange={(e) => setSpiralStage(e.target.value as ProcessingStage)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-blue-500 font-semibold text-slate-700"
                >
                  {drawingStages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Circle Drawing Card */}
            <div className="bg-slate-50/50 border border-slate-100 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Circle Patient Drawing</h3>
                <span className="text-[9px] uppercase font-mono bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded">Modality B</span>
              </div>
              
              {/* Simulated Drawing Viewport */}
              <div className="bg-white border border-slate-200 rounded-xl h-44 flex items-center justify-center p-4 relative overflow-hidden transition-all shadow-sm">
                <svg viewBox="0 0 100 100" className="w-32 h-32 stroke-blue-700 stroke-[1.8] fill-none transition-all duration-300" style={getFilterStyle(circleStage)}>
                  <circle cx="50" cy="50" r="30" className="stroke-[1.8]" />
                  <path d="M 50,20 C 58,20 62,24 62,30 C 62,38 48,60 50,20 Z" className="stroke-[1] opacity-40" /> {/* Simulated overlapping ends */}
                </svg>
              </div>

              {/* Steps selection dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Select Kernel Stage:</label>
                <select
                  value={circleStage}
                  onChange={(e) => setCircleStage(e.target.value as ProcessingStage)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-blue-500 font-semibold text-slate-700"
                >
                  {drawingStages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 3. Meander Drawing Card */}
            <div className="bg-slate-50/50 border border-slate-100 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Meander Patient Drawing</h3>
                <span className="text-[9px] uppercase font-mono bg-blue-50 text-blue-600 font-bold px-2 py-0.5 rounded">Modality C</span>
              </div>
              
              {/* Simulated Drawing Viewport */}
              <div className="bg-white border border-slate-200 rounded-xl h-44 flex items-center justify-center p-4 relative overflow-hidden transition-all shadow-sm">
                <svg viewBox="0 0 100 100" className="w-32 h-32 stroke-blue-700 stroke-[1.8] fill-none transition-all duration-300" style={getFilterStyle(meanderStage)}>
                  <path d="M 10,50 Q 20,20 30,50 T 50,50 T 70,50 T 90,50" />
                </svg>
              </div>

              {/* Steps selection dropdown */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Select Kernel Stage:</label>
                <select
                  value={meanderStage}
                  onChange={(e) => setMeanderStage(e.target.value as ProcessingStage)}
                  className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-blue-500 font-semibold text-slate-700"
                >
                  {drawingStages.map(stage => (
                    <option key={stage.id} value={stage.id}>{stage.label}</option>
                  ))}
                </select>
              </div>
            </div>

          </div>
        </motion.div>

        {/* ─── Existing Grid Content (Raw previews & Missing count) ─────────────────────────── */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Raw Dataset Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100 flex flex-col justify-between shadow-sm"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Database className="w-5 h-5 text-blue-600" /> Raw Diagnostic Data Preview
              </h2>
              <p className="text-xs text-slate-500 mb-4">Patient measurements directly extracted from acoustic frequency logs.</p>
              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-100">
                    <tr>
                      <th className="py-2.5 px-4">Patient ID</th>
                      <th className="py-2.5 px-4">MDVP:Jitter(%)</th>
                      <th className="py-2.5 px-4">MDVP:Shimmer</th>
                      <th className="py-2.5 px-4">HNR</th>
                      <th className="py-2.5 px-4">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {MOCK_RAW_ROWS.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-mono font-medium">{r.id}</td>
                        <td className="py-2.5 px-4">{r.jitter}</td>
                        <td className="py-2.5 px-4">
                          {r.shimmer ?? <span className="text-rose-500 font-bold bg-rose-50 px-1.5 py-0.5 rounded">NULL (Missing)</span>}
                        </td>
                        <td className="py-2.5 px-4">{r.hnr}</td>
                        <td className="py-2.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            r.status === "PD" ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                          }`}>{r.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-4">Note: Missing values (NULLs) occur due to transient microphone noise.</p>
          </motion.div>

          {/* Missing Values Breakdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-indigo-600" /> Missing Value Rates (%)
            </h2>
            <p className="text-xs text-slate-500 mb-5">Proportion of null values recorded across features in the source cohort.</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={MOCK_MISSING_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="feature" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                <Bar dataKey="missingRate" fill="#6366f1" radius={[4, 4, 0, 0]} name="Missing Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* ─── Before vs After Cleaning ───────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 border border-slate-100 space-y-4 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-blue-50 text-blue-600 rounded-xl"><CheckCircle className="w-5 h-5" /></span>
              <h3 className="font-bold text-slate-900">Missing Value Imputation</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Before processing, raw voice files contain missing data parameters. We implement <strong>KNN Imputation</strong> (k=5) using Euclidean metrics on nearest patient features.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-50 p-2.5 rounded-lg text-center">
                <span className="text-[10px] text-slate-400 block font-bold">BEFORE</span>
                <span className="text-sm font-black text-rose-600">8.3% Empty Cells</span>
              </div>
              <div className="bg-blue-50/50 p-2.5 rounded-lg text-center">
                <span className="text-[10px] text-blue-500 block font-bold">AFTER KNN</span>
                <span className="text-sm font-black text-emerald-600">0.0% Missing</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 border border-slate-100 space-y-4 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-purple-50 text-purple-600 rounded-xl"><Filter className="w-5 h-5" /></span>
              <h3 className="font-bold text-slate-900">Duplicate Record Filtration</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Avoids model variance inflation. Patients with multiple recordings on identical vocal parameters are collapsed to mean index metrics.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-50 p-2.5 rounded-lg text-center">
                <span className="text-[10px] text-slate-400 block font-bold">BEFORE</span>
                <span className="text-sm font-black text-slate-600">195 Samples</span>
              </div>
              <div className="bg-purple-50/50 p-2.5 rounded-lg text-center">
                <span className="text-[10px] text-purple-500 block font-bold">AFTER DE-DUP</span>
                <span className="text-sm font-black text-emerald-600">188 Unique</span>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 border border-slate-100 space-y-4 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><Sparkles className="w-5 h-5" /></span>
              <h3 className="font-bold text-slate-900">Acoustic Noise Reduction</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Passes voice files through a high-pass Butterworth filter (cutoff: 80Hz) to filter low-end environment humming before parameter derivation.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-50 p-2.5 rounded-lg text-center">
                <span className="text-[10px] text-slate-400 block font-bold">SNR BEFORE</span>
                <span className="text-sm font-black text-rose-600">14.2 dB</span>
              </div>
              <div className="bg-emerald-50/50 p-2.5 rounded-lg text-center">
                <span className="text-[10px] text-emerald-500 block font-bold">SNR AFTER</span>
                <span className="text-sm font-black text-emerald-600">32.8 dB</span>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Feature Processing & Distributions ─────────────── */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Normalization Line Chart */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-600" /> Feature Normalization (Min-Max Scaling)
            </h2>
            <p className="text-xs text-slate-500 mb-5">Scaling raw parameters (Hz values ranging [90-250]) down to standard bounds [0, 1].</p>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={MOCK_SCALING_BEFORE}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="index" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                <Line type="monotone" dataKey="raw" stroke="#f43f5e" strokeWidth={2} name="Raw Value (Hz)" />
                <Line type="monotone" dataKey="norm" stroke="#10b981" strokeWidth={2.5} name="Normalized (0-1)" />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Density distributions curve */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-6 border border-slate-100 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" /> Density Distribution: PD vs Healthy
            </h2>
            <p className="text-xs text-slate-500 mb-5">Frequency distribution density curve showing peak boundaries for voice frequency index.</p>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={MOCK_DISTRIBUTION}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="val" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }} />
                <Area type="monotone" dataKey="healthy" stroke="#10b981" fill="rgba(16,185,129,0.15)" strokeWidth={2} name="Healthy Cohort" />
                <Area type="monotone" dataKey="pd" stroke="#ef4444" fill="rgba(239,68,68,0.15)" strokeWidth={2} name="Parkinson's Cohort" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

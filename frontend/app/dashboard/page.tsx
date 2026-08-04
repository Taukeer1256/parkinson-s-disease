"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import {
  Activity, Users, TrendingUp, AlertTriangle,
  CheckCircle2, Brain, Mic, PenTool, Clock, Shield, Plus, FileText, ArrowRight
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getDashboardStats, getRecentPredictions, getRiskDistribution } from "@/lib/api";
import PatientInfoCard from "@/components/cards/PatientInfoCard";
import VoiceBiomarkersCard from "@/components/cards/VoiceBiomarkersCard";
import HandwritingResultCard from "@/components/cards/HandwritingResultCard";
import { RiskScoreCard, PredictionConfidenceCard, ModelUsedCard, ExecutionTimeCard } from "@/components/cards/MetricCards";

const RISK_COLORS: Record<string, string> = {
  Low: "#10b981",
  Moderate: "#f59e0b",
  Medium: "#f59e0b",
  High: "#ef4444",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({
    total_patients: 195,
    total_predictions: 48,
    pd_detected: 36,
    healthy: 12,
    detection_rate_percent: 75.0,
    avg_confidence: 0.942,
  });

  const [recent, setRecent] = useState<any[]>([]);
  const [riskDist, setRiskDist] = useState<any[]>([
    { risk_level: "High", count: 28 },
    { risk_level: "Moderate", count: 8 },
    { risk_level: "Low", count: 12 },
  ]);

  useEffect(() => {
    async function loadData() {
      try {
        const s = await getDashboardStats();
        if (s) setStats(s);
        const r = await getRecentPredictions(6);
        if (r) setRecent(r);
        const rd = await getRiskDistribution();
        if (rd && rd.length > 0) setRiskDist(rd);
      } catch (e) {
        console.error("Dashboard API fallback to local state:", e);
      }
    }
    loadData();
  }, []);

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>Medical AI Analytics Suite</span>
            </div>
            <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100 mt-1">
              Clinical Decision Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Button asChild variant="neon">
              <Link href="/fusion">
                <Plus className="w-4 h-4 mr-1.5" /> New Multi-Modal Diagnosis
              </Link>
            </Button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <RiskScoreCard riskLevel="High" score={0.885} />
          <PredictionConfidenceCard confidence={stats.avg_confidence} />
          <ModelUsedCard modelName="Weighted Fusion (XGBoost + EffNet)" />
          <ExecutionTimeCard timeMs={320} />
        </div>

        {/* Diagnostic Cards Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          <PatientInfoCard />
          <VoiceBiomarkersCard />
          <HandwritingResultCard />
        </div>

        {/* Analytics & Risk Distribution */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Risk Pie Chart */}
          <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Patient Risk Distribution</h3>
              <p className="text-xs text-slate-400">Classification breakdown across patients</p>
            </div>

            <div className="h-[220px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDist}
                    dataKey="count"
                    nameKey="risk_level"
                    cx="50%"
                    cy="50%"
                    outerRadius={75}
                    innerRadius={45}
                    paddingAngle={4}
                  >
                    {riskDist.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={RISK_COLORS[entry.risk_level] || "#3b82f6"} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex justify-center gap-4 text-xs font-semibold pt-2">
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Low</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Moderate</div>
              <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> High</div>
            </div>
          </div>

          {/* Recent Predictions Table */}
          <div className="lg:col-span-2 glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Recent Diagnostic Screening Logs</h3>
                <p className="text-xs text-slate-400">Latest multi-modal and single-modality evaluations</p>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link href="/history" className="text-xs text-blue-600 dark:text-blue-400">
                  View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 uppercase font-bold text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Modality</th>
                    <th className="p-3">Prediction</th>
                    <th className="p-3">Probability</th>
                    <th className="p-3">Risk</th>
                    <th className="p-3 text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {recent.length > 0 ? (
                    recent.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3 font-mono font-bold text-slate-900 dark:text-slate-100">#{r.id}</td>
                        <td className="p-3 uppercase text-blue-600 font-semibold">{r.modality}</td>
                        <td className="p-3 font-bold">{r.prediction}</td>
                        <td className="p-3 font-mono">{(r.probability * 100).toFixed(1)}%</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            r.risk_level === "High" ? "bg-rose-50 text-rose-700" : r.risk_level === "Low" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                          }`}>
                            {r.risk_level}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <Link href={`/report?id=${r.id}`} className="text-blue-600 hover:underline font-bold">
                            PDF
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-slate-400">No predictions recorded yet. Run a prediction to get started.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}

"use client";

import { Shield, Users, Server, Database, Activity, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const SYSTEM_SERVICES = [
  { name: "FastAPI Backend Server", status: "Active", port: "8000", uptime: "99.98%" },
  { name: "Next.js Frontend Client", status: "Active", port: "3000", uptime: "99.99%" },
  { name: "SQLite Database", status: "Connected", details: "parkinsons.db", size: "90 KB" },
  { name: "ReportLab PDF Engine", status: "Ready", output: "/outputs/reports", queue: "0 pending" },
  { name: "ML Inference Manager", status: "Loaded", models: "10 Models (.pkl, .pth)", version: "v1" },
];

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-100 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            <Shield className="w-3.5 h-3.5" />
            <span>Administrative Controls</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100 mt-1">
            Admin System Console
          </h1>
        </div>

        {/* System Services Grid */}
        <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">System Microservices Status</h3>
            <Button size="sm" variant="outline">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh Status
            </Button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {SYSTEM_SERVICES.map((s, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-slate-100">{s.name}</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Port: {s.port || "N/A"} | {s.details || s.models || s.output || ""}</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 font-bold border border-emerald-200 dark:border-emerald-800">
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { History, Filter, FileText, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getHistory } from "@/lib/api";

export default function HistoryPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [skip, setSkip] = useState(0);
  const [modalityFilter, setModalityFilter] = useState<string>("");
  const [riskFilter, setRiskFilter] = useState<string>("");

  const limit = 10;

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await getHistory(skip, limit, modalityFilter || undefined, riskFilter || undefined);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [skip, modalityFilter, riskFilter]);

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
              <History className="w-3.5 h-3.5" />
              <span>Audit Trail & Records</span>
            </div>
            <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100 mt-1">
              Prediction History
            </h1>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <select
              value={modalityFilter}
              onChange={(e) => { setModalityFilter(e.target.value); setSkip(0); }}
              className="h-9 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <option value="">All Modalities</option>
              <option value="voice">Voice</option>
              <option value="handwriting">Handwriting</option>
              <option value="multi-modal">Multi-Modal</option>
            </select>

            <select
              value={riskFilter}
              onChange={(e) => { setRiskFilter(e.target.value); setSkip(0); }}
              className="h-9 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <option value="">All Risk Levels</option>
              <option value="High">High Risk</option>
              <option value="Moderate">Moderate Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>
        </div>

        {/* History Table */}
        <div className="glass-card overflow-hidden border border-slate-100 dark:border-slate-800">
          {loading ? (
            <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span>Loading prediction logs...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              No prediction logs found matching selected criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 uppercase font-bold text-slate-400">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Modality</th>
                    <th className="p-4">Prediction</th>
                    <th className="p-4">Probability</th>
                    <th className="p-4">Risk Level</th>
                    <th className="p-4">Latency</th>
                    <th className="p-4">Timestamp</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {items.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">#{row.id}</td>
                      <td className="p-4 uppercase font-semibold text-blue-600 dark:text-blue-400">{row.modality}</td>
                      <td className="p-4 font-bold text-slate-800 dark:text-slate-200">{row.prediction}</td>
                      <td className="p-4 font-mono font-semibold">{(row.probability * 100).toFixed(1)}%</td>
                      <td className="p-4">
                        <Badge variant={row.risk_level?.toLowerCase() as any}>{row.risk_level} Risk</Badge>
                      </td>
                      <td className="p-4 font-mono text-slate-500">{Math.round(row.processing_time_ms)} ms</td>
                      <td className="p-4 text-slate-400">{new Date(row.created_at).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        <Button asChild size="sm" variant="ghost">
                          <Link href={`/report?id=${row.id}`}>
                            <FileText className="w-3.5 h-3.5 mr-1 text-blue-600" />
                            PDF
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Showing {skip + 1} to {Math.min(skip + limit, total)} of {total} records</span>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={skip === 0}
              onClick={() => setSkip(Math.max(0, skip - limit))}
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={skip + limit >= total}
              onClick={() => setSkip(skip + limit)}
            >
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>

      </div>
    </main>
  );
}

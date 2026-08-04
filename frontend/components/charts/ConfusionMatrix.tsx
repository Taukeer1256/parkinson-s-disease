"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

interface MatrixProps {
  tp?: number;
  fp?: number;
  fn?: number;
  tn?: number;
  title?: string;
  modelName?: string;
}

export default function ConfusionMatrix({
  tp = 37,
  fp = 0,
  fn = 1,
  tn = 36,
  title = "Confusion Matrix",
  modelName = "EfficientNet-B0 (Handwriting)",
}: MatrixProps) {
  const total = tp + fp + fn + tn;
  const accuracy = ((tp + tn) / total) * 100;
  const recall = (tp / (tp + fn)) * 100;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base font-bold">
          <span>{title}</span>
          <span className="text-xs font-mono text-emerald-600 font-bold">Acc: {accuracy.toFixed(1)}%</span>
        </CardTitle>
        <CardDescription>{modelName} — Test Set Performance (Paper Fig. 3)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
          {/* True Positive */}
          <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center">
            <span className="text-xs uppercase font-semibold text-emerald-700 dark:text-emerald-400 block mb-1">True Positive (PD)</span>
            <span className="text-3xl font-black text-emerald-800 dark:text-emerald-300 font-display">{tp}</span>
            <span className="text-[10px] text-emerald-600 block mt-1">Correctly Detected</span>
          </div>

          {/* False Positive */}
          <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-center">
            <span className="text-xs uppercase font-semibold text-rose-700 dark:text-rose-400 block mb-1">False Positive</span>
            <span className="text-3xl font-black text-rose-800 dark:text-rose-300 font-display">{fp}</span>
            <span className="text-[10px] text-rose-600 block mt-1">False Alarm</span>
          </div>

          {/* False Negative */}
          <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-center">
            <span className="text-xs uppercase font-semibold text-amber-700 dark:text-amber-400 block mb-1">False Negative</span>
            <span className="text-3xl font-black text-amber-800 dark:text-amber-300 font-display">{fn}</span>
            <span className="text-[10px] text-amber-600 block mt-1">Missed Case</span>
          </div>

          {/* True Negative */}
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-center">
            <span className="text-xs uppercase font-semibold text-blue-700 dark:text-blue-400 block mb-1">True Negative (Healthy)</span>
            <span className="text-3xl font-black text-blue-800 dark:text-blue-300 font-display">{tn}</span>
            <span className="text-[10px] text-blue-600 block mt-1">Correctly Cleared</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 font-semibold px-1">
          <span>Sensitivity / Recall: {recall.toFixed(1)}%</span>
          <span>False Negatives: {fn}</span>
        </div>
      </CardContent>
    </Card>
  );
}

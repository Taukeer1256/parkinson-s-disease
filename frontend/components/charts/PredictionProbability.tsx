"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface GaugeProps {
  probability: number;
  prediction: string;
  riskLevel: string;
  confidence: number;
}

export default function PredictionProbability({
  probability = 0.885,
  prediction = "Parkinson's Detected",
  riskLevel = "High",
  confidence = 0.885,
}: GaugeProps) {
  const isPD = probability > 0.5;
  const pct = Math.round(probability * 100);

  return (
    <Card className="w-full text-center">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center justify-between">
          <span>AI Clinical Risk Gauge</span>
          <Badge variant={riskLevel.toLowerCase() as any}>{riskLevel} Risk</Badge>
        </CardTitle>
        <CardDescription>Consolidated multi-modal diagnosis outcome</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-2">
        {/* Large probability ring */}
        <div className="relative inline-flex items-center justify-center my-2">
          <svg className="w-36 h-36 transform -rotate-90">
            <circle cx="72" cy="72" r="60" stroke="currentColor" strokeWidth="10" className="text-slate-100 dark:text-slate-800" fill="transparent" />
            <circle
              cx="72"
              cy="72"
              r="60"
              stroke="currentColor"
              strokeWidth="10"
              strokeDasharray={377}
              strokeDashoffset={377 - (377 * pct) / 100}
              strokeLinecap="round"
              className={`transition-all duration-1000 ${isPD ? "text-rose-500" : "text-emerald-500"}`}
              fill="transparent"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">{pct}%</span>
            <span className="text-[10px] uppercase font-bold text-slate-400">Probability</span>
          </div>
        </div>

        <div>
          <h4 className={`text-lg font-bold ${isPD ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
            {prediction}
          </h4>
          <p className="text-xs text-slate-500 mt-1">
            Confidence: <span className="font-bold text-slate-800 dark:text-slate-200">{(confidence * 100).toFixed(1)}%</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

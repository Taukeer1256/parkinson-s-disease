"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface SHAPItem {
  feature: string;
  shap_value: number;
  abs_importance?: number;
}

interface SHAPWaterfallProps {
  data?: SHAPItem[];
  baseValue?: number;
}

const DEFAULT_SHAP: SHAPItem[] = [
  { feature: "spread1 = -4.21", shap_value: +0.285 },
  { feature: "PPE = 0.384", shap_value: +0.215 },
  { feature: "RPDE = 0.612", shap_value: +0.178 },
  { feature: "HNR = 16.4 dB", shap_value: -0.142 },
  { feature: "DFA = 0.765", shap_value: +0.095 },
  { feature: "MDVP:Shimmer = 0.054", shap_value: +0.082 },
  { feature: "fo_mean = 188.2 Hz", shap_value: -0.045 },
];

export default function SHAPWaterfall({ data = DEFAULT_SHAP, baseValue = 0.50 }: SHAPWaterfallProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base font-bold flex items-center justify-between">
          <span>SHAP Feature Attribution (Waterfall Analysis)</span>
          <span className="text-xs font-mono text-slate-500">Base f(x) = {baseValue.toFixed(2)}</span>
        </CardTitle>
        <CardDescription>Individual feature contributions driving the current prediction score (Paper Section X-A)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {data.map((item, idx) => {
            const isPositive = item.shap_value >= 0;
            const widthPct = Math.min(Math.abs(item.shap_value) * 200, 100);

            return (
              <div key={idx} className="flex items-center gap-3 text-xs">
                <div className="w-44 font-mono font-medium text-slate-700 dark:text-slate-300 truncate">
                  {item.feature}
                </div>

                <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-4 relative overflow-hidden flex items-center">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isPositive ? "bg-rose-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>

                <div className={`w-20 text-right font-bold font-mono flex items-center justify-end gap-0.5 ${
                  isPositive ? "text-rose-600" : "text-emerald-600"
                }`}>
                  {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  <span>{isPositive ? "+" : ""}{item.shap_value.toFixed(4)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

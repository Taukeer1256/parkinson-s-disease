"use client";

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

// Benchmark ROC data from NeuroScan AI research paper (Fig. 4)
const DEFAULT_ROC_DATA = [
  { fpr: 0.0, effnet: 0.0, resnet: 0.0, vit: 0.0, xgboost: 0.0, baseline: 0.0 },
  { fpr: 0.02, effnet: 0.95, resnet: 0.92, vit: 0.90, xgboost: 0.88, baseline: 0.02 },
  { fpr: 0.05, effnet: 0.98, resnet: 0.96, vit: 0.95, xgboost: 0.93, baseline: 0.05 },
  { fpr: 0.10, effnet: 0.995, resnet: 0.985, vit: 0.975, xgboost: 0.965, baseline: 0.10 },
  { fpr: 0.20, effnet: 0.999, resnet: 0.995, vit: 0.990, xgboost: 0.985, baseline: 0.20 },
  { fpr: 0.50, effnet: 1.0, resnet: 1.0, vit: 1.0, xgboost: 1.0, baseline: 0.50 },
  { fpr: 1.0, effnet: 1.0, resnet: 1.0, vit: 1.0, xgboost: 1.0, baseline: 1.0 },
];

export default function ROCCurve() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base font-bold">
          <span>ROC Curve Analysis</span>
          <span className="text-xs text-blue-600 font-mono">Top AUC: 99.9%</span>
        </CardTitle>
        <CardDescription>Receiver Operating Characteristic curves across evaluated architectures (Paper Fig. 4)</CardDescription>
      </CardHeader>
      <CardContent className="h-[320px] w-full pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={DEFAULT_ROC_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="fpr" type="number" domain={[0, 1]} tickFormatter={(v) => v.toFixed(1)} label={{ value: 'False Positive Rate', position: 'insideBottom', offset: -5, fontSize: 11 }} />
            <YAxis domain={[0, 1]} tickFormatter={(v) => v.toFixed(1)} label={{ value: 'True Positive Rate', angle: -90, position: 'insideLeft', fontSize: 11 }} />
            <Tooltip formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, '']} labelFormatter={(v) => `FPR: ${v}`} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="effnet" name="EfficientNet-B0 (AUC=0.999)" stroke="#2563eb" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="resnet" name="ResNet50 (AUC=0.997)" stroke="#7c3aed" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="vit" name="Vision Transformer (AUC=0.996)" stroke="#db2777" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="xgboost" name="XGBoost Voice (AUC=0.995)" stroke="#059669" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="baseline" name="Random Guess (AUC=0.50)" stroke="#94a3b8" strokeDasharray="4 4" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

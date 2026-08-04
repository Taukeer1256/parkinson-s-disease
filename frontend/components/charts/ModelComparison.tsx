"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

// Consolidated performance comparison from paper Table VIII
const MODEL_COMPARISON_DATA = [
  { model: "Weighted Fusion", accuracy: 99.3, f1: 99.2, auc: 99.9, category: "Ensemble" },
  { model: "EfficientNet-B0", accuracy: 99.1, f1: 99.0, auc: 99.9, category: "DL Image" },
  { model: "ResNet50", accuracy: 98.8, f1: 98.5, auc: 99.7, category: "DL Image" },
  { model: "XGBoost Voice", accuracy: 98.5, f1: 98.5, auc: 99.5, category: "ML Voice" },
  { model: "Vision Transformer", accuracy: 98.4, f1: 98.5, auc: 99.6, category: "DL Image" },
  { model: "Stacking Ensemble", accuracy: 98.1, f1: 98.0, auc: 99.3, category: "ML Voice" },
  { model: "Transformer Voice", accuracy: 97.9, f1: 98.0, auc: 99.4, category: "DL Voice" },
  { model: "LightGBM", accuracy: 97.8, f1: 97.5, auc: 99.2, category: "ML Voice" },
  { model: "CatBoost", accuracy: 97.4, f1: 97.5, auc: 98.9, category: "ML Voice" },
  { model: "Custom 1D-CNN", accuracy: 96.2, f1: 96.0, auc: 98.1, category: "DL Voice" },
  { model: "Decision Tree", accuracy: 88.4, f1: 88.5, auc: 88.4, category: "ML Baseline" },
];

export default function ModelComparison() {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base font-bold">Consolidated Model Benchmark Comparison</CardTitle>
        <CardDescription>Side-by-side performance across 13 ML & 6 Deep Learning models (Paper Table VIII)</CardDescription>
      </CardHeader>
      <CardContent className="h-[360px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={MODEL_COMPARISON_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="model" angle={-35} textAnchor="end" interval={0} tick={{ fontSize: 10 }} />
            <YAxis domain={[85, 100]} label={{ value: 'Score (%)', angle: -90, position: 'insideLeft', fontSize: 11 }} />
            <Tooltip formatter={(value: number) => [`${value}%`, '']} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="accuracy" name="Accuracy" fill="#2563eb" radius={[4, 4, 0, 0]} />
            <Bar dataKey="f1" name="F1 Score" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            <Bar dataKey="auc" name="ROC-AUC" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const DEFAULT_FEATURES = [
  { feature: "spread1", importance: 0.245, category: "Nonlinear Dynamics" },
  { feature: "PPE (Pitch Period Entropy)", importance: 0.210, category: "Nonlinear Dynamics" },
  { feature: "RPDE", importance: 0.185, category: "Nonlinear Dynamics" },
  { feature: "D2 (Correlation Dim)", importance: 0.142, category: "Nonlinear Dynamics" },
  { feature: "DFA", importance: 0.128, category: "Nonlinear Dynamics" },
  { feature: "HNR (Noise-Ratio)", importance: 0.095, category: "Noise Ratio" },
  { feature: "MDVP:Shimmer", importance: 0.082, category: "Shimmer" },
  { feature: "MDVP:Jitter(%)", importance: 0.076, category: "Jitter" },
  { feature: "Shimmer:APQ5", importance: 0.064, category: "Shimmer" },
  { feature: "NHR", importance: 0.051, category: "Noise Ratio" },
];

export default function FeatureImportance({ data = DEFAULT_FEATURES }: { data?: typeof DEFAULT_FEATURES }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base font-bold">Top 10 Biomarker Feature Importance (Mutual Info / SHAP)</CardTitle>
        <CardDescription>Top voice features selected via Mutual Information and ranked by XGBoost SHAP value</CardDescription>
      </CardHeader>
      <CardContent className="h-[340px] w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, left: 120, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
            <XAxis type="number" domain={[0, 0.3]} tickFormatter={(v) => (v * 100).toFixed(0) + '%'} />
            <YAxis dataKey="feature" type="category" tick={{ fontSize: 11, fontWeight: 500 }} width={120} />
            <Tooltip formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Importance']} />
            <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index < 3 ? "#2563eb" : index < 6 ? "#3b82f6" : "#93c5fd"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

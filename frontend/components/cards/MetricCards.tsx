import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ShieldAlert, Cpu, Clock, Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function RiskScoreCard({ riskLevel = "High", score = 0.885 }: { riskLevel?: string; score?: number }) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase font-bold text-slate-400 flex items-center justify-between">
          <span>Risk Classification</span>
          <ShieldAlert className="w-4 h-4 text-rose-500" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between">
          <Badge variant={riskLevel.toLowerCase() as any} className="text-sm px-3 py-1">{riskLevel} Risk</Badge>
          <span className="text-2xl font-black font-display text-slate-900 dark:text-slate-100">{(score * 100).toFixed(1)}%</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function PredictionConfidenceCard({ confidence = 0.942 }: { confidence?: number }) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase font-bold text-slate-400 flex items-center justify-between">
          <span>Prediction Certainty</span>
          <Award className="w-4 h-4 text-emerald-500" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-black font-display text-emerald-600 dark:text-emerald-400">{(confidence * 100).toFixed(1)}%</span>
          <span className="text-xs text-slate-400 font-semibold">High Certainty</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function ModelUsedCard({ modelName = "Weighted Fusion (XGBoost + EffNet)" }: { modelName?: string }) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase font-bold text-slate-400 flex items-center justify-between">
          <span>Architecture Used</span>
          <Cpu className="w-4 h-4 text-blue-500" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate">{modelName}</span>
        <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">Paper Accuracy: 99.3%</span>
      </CardContent>
    </Card>
  );
}

export function ExecutionTimeCard({ timeMs = 320 }: { timeMs?: number }) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase font-bold text-slate-400 flex items-center justify-between">
          <span>Inference Latency</span>
          <Clock className="w-4 h-4 text-indigo-500" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-black font-display text-indigo-600 dark:text-indigo-400">{Math.round(timeMs)} ms</span>
          <span className="text-xs text-slate-400 font-semibold">Sub-second</span>
        </div>
      </CardContent>
    </Card>
  );
}

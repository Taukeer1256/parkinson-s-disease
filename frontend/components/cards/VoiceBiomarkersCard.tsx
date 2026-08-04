import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Mic, Activity } from "lucide-react";

interface VoiceProps {
  fo?: number;
  jitter?: number;
  shimmer?: number;
  hnr?: number;
  ppe?: number;
}

export default function VoiceBiomarkersCard({
  fo = 188.2,
  jitter = 0.0035,
  shimmer = 0.018,
  hnr = 26.4,
  ppe = 0.12,
}: VoiceProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <Mic className="w-4 h-4 text-blue-600" />
          Acoustic Voice Biomarkers
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">F0 Pitch Mean</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{fo.toFixed(1)} Hz</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Jitter (Local)</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{(jitter * 100).toFixed(3)}%</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Shimmer (Local)</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{(shimmer * 100).toFixed(2)}%</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">HNR Ratio</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{hnr.toFixed(1)} dB</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

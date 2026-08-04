import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PenTool, Eye } from "lucide-react";

interface HandwritingProps {
  drawingType?: string;
  contourArea?: number;
  edgeDensity?: number;
  gradcamUrl?: string;
}

export default function HandwritingResultCard({
  drawingType = "Spiral",
  contourArea = 4520,
  edgeDensity = 0.084,
  gradcamUrl = "/outputs/gradcam_sample.jpg",
}: HandwritingProps) {
  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-bold flex items-center gap-2 text-slate-700 dark:text-slate-300">
          <PenTool className="w-4 h-4 text-purple-600" />
          Handwriting Drawing Kinematics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Drawing Task:</span>
          <span className="font-bold text-purple-600 bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded-full">{drawingType}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-400 block">Contour Area</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{contourArea.toLocaleString()} px²</span>
          </div>
          <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <span className="text-[10px] text-slate-400 block">Edge Density</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{(edgeDensity * 100).toFixed(1)}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

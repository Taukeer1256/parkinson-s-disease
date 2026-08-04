import { Suspense } from "react";
import { ReportContent } from "./ReportContent";

export default function ReportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center text-sm text-slate-500">
          Loading Report Generator...
        </div>
      }
    >
      <ReportContent />
    </Suspense>
  );
}

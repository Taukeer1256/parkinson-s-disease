import { Suspense } from "react";
import { HandwritingContent } from "./HandwritingContent";

export default function HandwritingPredictPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center text-sm text-slate-500">
          Loading Handwriting Analysis...
        </div>
      }
    >
      <HandwritingContent />
    </Suspense>
  );
}

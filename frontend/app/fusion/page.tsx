import { Suspense } from "react";
import { FusionContent } from "./FusionContent";

export default function FusionPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center text-sm text-slate-500">
          Loading Fusion Engine...
        </div>
      }
    >
      <FusionContent />
    </Suspense>
  );
}

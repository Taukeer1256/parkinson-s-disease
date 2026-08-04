import { Suspense } from "react";
import { VoiceContent } from "./VoiceContent";

export default function VoicePredictPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen pt-28 text-center text-sm text-slate-500">
          Loading Voice Analysis...
        </div>
      }
    >
      <VoiceContent />
    </Suspense>
  );
}

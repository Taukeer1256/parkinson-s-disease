"use client";

import { redirect } from "next/navigation";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Legacy /predict route → redirect to /fusion (multi-modal)
export default function PredictRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/fusion");
  }, [router]);
  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-slate-400 text-sm">Redirecting to Multi-Modal Fusion...</p>
    </div>
  );
}

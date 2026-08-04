"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, Download, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateCustomPDFReport } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function ReportContent() {
  const searchParams = useSearchParams();
  const predId = searchParams.get("id") || "1";

  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<any>(null);

  const [formData, setFormData] = useState({
    prediction_id: parseInt(predId, 10) || 1,
    patient_name: "John Doe",
    patient_age: 65,
    patient_gender: "Male",
    doctor_notes: "Confirmed vocal jitter and tremor patterns. Recommended for DaTSCAN confirmation.",
    hospital_name: "NeuroScan AI Clinical Laboratory",
  });

  const handleGeneratePDF = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await generateCustomPDFReport(formData);
      setReportResult(data);
    } catch (err: any) {
      alert("Failed to generate PDF report: " + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <FileText className="w-3.5 h-3.5" />
            <span>Hospital-Grade Report Generator (ReportLab &amp; QR Verification)</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100">
            Generate Clinical PDF Report
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
            Compile diagnosis metrics, SHAP biomarkers, and doctor notes into a printable hospital PDF.
          </p>
        </div>

        {/* Report Customization Form */}
        <form onSubmit={handleGeneratePDF} className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Hospital / Clinic Name</Label>
              <Input
                value={formData.hospital_name}
                onChange={(e) => setFormData({ ...formData, hospital_name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Prediction Record ID</Label>
              <Input
                type="number"
                value={formData.prediction_id}
                onChange={(e) => setFormData({ ...formData, prediction_id: parseInt(e.target.value, 10) || 1 })}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>Patient Full Name</Label>
              <Input
                value={formData.patient_name}
                onChange={(e) => setFormData({ ...formData, patient_name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Age</Label>
              <Input
                type="number"
                value={formData.patient_age}
                onChange={(e) => setFormData({ ...formData, patient_age: parseInt(e.target.value, 10) || 0 })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Gender</Label>
              <Input
                value={formData.patient_gender}
                onChange={(e) => setFormData({ ...formData, patient_gender: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Physician Clinical Notes &amp; Recommendations</Label>
            <textarea
              rows={3}
              value={formData.doctor_notes}
              onChange={(e) => setFormData({ ...formData, doctor_notes: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={loading} variant="neon" size="lg">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Building PDF with ReportLab &amp; QR Code...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate &amp; Download PDF
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Report Download Ready Box */}
        {reportResult && (
          <div className="glass-card p-6 border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">PDF Report Ready!</h4>
                <p className="text-xs text-slate-500 font-mono">Report ID: {reportResult.report_id}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button asChild variant="neon">
                <a href={`${API_URL}${reportResult.pdf_url}`} target="_blank" rel="noreferrer" download>
                  <Download className="w-4 h-4 mr-2" /> Download PDF Report
                </a>
              </Button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

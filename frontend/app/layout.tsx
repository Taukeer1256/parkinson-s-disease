import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Providers from "@/lib/providers";

export const metadata: Metadata = {
  title: "NeuroScan AI — Parkinson's Disease Detection",
  description:
    "Advanced AI-powered Parkinson's Disease detection using voice biomarkers and handwriting analysis. Early detection with SHAP explainability.",
  keywords: ["Parkinson's disease", "AI detection", "voice analysis", "machine learning", "medical AI"],
  openGraph: {
    title: "NeuroScan AI — Parkinson's Disease Detection",
    description: "Advanced AI-powered Parkinson's Detection",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>
          <Navbar />
          {children}
        </Providers>
      </body>
    </html>
  );
}

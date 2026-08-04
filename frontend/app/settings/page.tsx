"use client";

import { useState } from "react";
import { Settings, Shield, Sliders, Database, Save, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import DarkModeToggle from "@/components/layout/DarkModeToggle";

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [voiceWeight, setVoiceWeight] = useState(0.38);
  const [handwritingWeight, setHandwritingWeight] = useState(0.62);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <main className="min-h-screen bg-background text-foreground pt-28 pb-20 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <Settings className="w-3.5 h-3.5" />
            <span>Platform Configuration</span>
          </div>
          <h1 className="text-3xl font-black font-display text-slate-900 dark:text-slate-100 mt-1">
            System Settings
          </h1>
        </div>

        {/* Fusion Weight Settings */}
        <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <Sliders className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Multi-Modal Fusion Weights</h3>
              <p className="text-xs text-slate-400">Default weights validated in paper (Voice: 0.38, Handwriting: 0.62)</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span>Voice Biomarker Weight: {(voiceWeight * 100).toFixed(0)}%</span>
                <span>Handwriting Kinematics Weight: {(handwritingWeight * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.01"
                value={voiceWeight}
                onChange={(e) => {
                  const vw = parseFloat(e.target.value);
                  setVoiceWeight(vw);
                  setHandwritingWeight(parseFloat((1 - vw).toFixed(2)));
                }}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Theme Settings */}
        <div className="glass-card p-6 border border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Appearance & Theme</h3>
          <div className="flex items-center justify-between text-xs">
            <span>Toggle Dark/Light Mode Theme</span>
            <DarkModeToggle />
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSave} variant="neon" size="lg">
            {saved ? (
              <>
                <Check className="w-4 h-4 mr-2" /> Settings Saved!
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" /> Save Configuration
              </>
            )}
          </Button>
        </div>

      </div>
    </main>
  );
}

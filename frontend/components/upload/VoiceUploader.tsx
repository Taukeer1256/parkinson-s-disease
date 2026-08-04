"use client";

import { useState, useRef } from "react";
import { Mic, Upload, FileAudio, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VoiceUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export default function VoiceUploader({ onFileSelect, isLoading = false }: VoiceUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.includes("audio") || file.name.endsWith(".wav") || file.name.endsWith(".mp3"))) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`upload-zone p-8 text-center cursor-pointer transition-all duration-300 ${
        isDragging ? "dragging border-blue-500 bg-blue-50/50" : ""
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.wav,.mp3,.ogg,.flac"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="flex flex-col items-center justify-center space-y-3">
        <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
          <Mic className="w-8 h-8" />
        </div>

        {selectedFile ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
              <FileAudio className="w-4 h-4 text-emerald-600" />
              <span>{selectedFile.name}</span>
            </div>
            <span className="text-xs text-slate-400">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
            
            {/* Animated Waveform Indicator */}
            <div className="flex items-center justify-center gap-1 pt-2 h-8">
              <div className="waveform-bar" style={{ animationDelay: "0ms" }} />
              <div className="waveform-bar" style={{ animationDelay: "150ms" }} />
              <div className="waveform-bar" style={{ animationDelay: "300ms" }} />
              <div className="waveform-bar" style={{ animationDelay: "450ms" }} />
              <div className="waveform-bar" style={{ animationDelay: "600ms" }} />
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Upload Vocal Recording (.wav, .mp3)</h4>
            <p className="text-xs text-slate-400">Drag & drop sustained phonation vowel sound /a/ recording</p>
            <span className="text-[10px] text-blue-600 font-semibold block pt-2">Oxford PD Schema (22 Dysphonia Features)</span>
          </div>
        )}
      </div>
    </div>
  );
}

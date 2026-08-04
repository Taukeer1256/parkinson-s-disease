"use client";

import { useState, useRef } from "react";
import { PenTool, Image as ImageIcon, FileImage } from "lucide-react";

interface HandwritingUploaderProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export default function HandwritingUploader({ onFileSelect, isLoading = false }: HandwritingUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (file && (file.type.includes("image") || file.name.endsWith(".png") || file.name.endsWith(".jpg"))) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      onFileSelect(file);
    }
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
      }}
      onClick={() => fileInputRef.current?.click()}
      className={`upload-zone p-8 text-center cursor-pointer transition-all duration-300 ${
        isDragging ? "dragging border-purple-500 bg-purple-50/50" : ""
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <div className="flex flex-col items-center justify-center space-y-3">
        {previewUrl ? (
          <div className="space-y-3">
            <img src={previewUrl} alt="Drawing preview" className="w-28 h-28 object-contain rounded-xl border border-slate-200 shadow-sm mx-auto bg-white" />
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
              <FileImage className="w-4 h-4 text-purple-600" />
              <span>{selectedFile?.name}</span>
            </div>
          </div>
        ) : (
          <>
            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400">
              <PenTool className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Upload Handwriting Drawing Image (.png, .jpg)</h4>
              <p className="text-xs text-slate-400">Drag & drop spiral, meander, or circle drawing</p>
              <span className="text-[10px] text-purple-600 font-semibold block pt-2">HandPD Dataset (EfficientNet-B0 CLAHE Pipeline)</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

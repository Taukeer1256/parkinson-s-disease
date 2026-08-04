"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, RefreshCw, Activity, ArrowLeft, CheckCircle, ShieldAlert } from "lucide-react";
import Link from "next/link";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function LiveVoicePage() {
  const [recording, setRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  const timerInterval = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 🎙️ Web Audio Real-Time Waveform Visualizer
  const startVisualizer = (stream: MediaStream) => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    analyser.fftSize = 256;
    
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      if (!canvas || !ctx || !analyser) return;
      animationFrameRef.current = requestAnimationFrame(draw);
      
      analyser.getByteFrequencyData(dataArray);
      ctx.fillStyle = "rgba(11, 15, 25, 0.2)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
        
        // Dynamic cyan-to-purple gradient bars
        const grad = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
        grad.addColorStop(0, "#3b82f6");
        grad.addColorStop(1, "#a855f7");

        ctx.fillStyle = grad;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
        x += barWidth;
      }
    };
    draw();
  };

  const stopVisualizer = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current) audioContextRef.current.close();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunks.current = [];

      mr.ondataavailable = (e) => audioChunks.current.push(e.data);
      mr.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: "audio/wav" });
        setFile(new File([blob], "live_sample.wav", { type: "audio/wav" }));
        stream.getTracks().forEach((t) => t.stop());
      };

      mr.start();
      mediaRecorder.current = mr;
      setRecording(true);
      setTimer(0);
      setResult(null);
      setError(null);

      // Start timer
      timerInterval.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);

      startVisualizer(stream);
    } catch {
      setError("Microphone permission denied. Access is required for live trials.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current) mediaRecorder.current.stop();
    setRecording(false);
    stopVisualizer();
    if (timerInterval.current) clearInterval(timerInterval.current);
  };

  const handleAnalyse = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await axios.post(`${API_URL}/api/v1/predict/voice?include_explainability=true`, form, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Voice analysis failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
      stopVisualizer();
    };
  }, []);

  return (
    <div className="min-h-screen pt-24 px-4 pb-16 flex flex-col justify-center relative">
      
      {/* Background orbs */}
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl mx-auto w-full z-10 space-y-6">
        
        {/* Navigation Link */}
        <Link href="/predict/voice" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-white transition-all w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Upload
        </Link>

        {/* Diagnostic Panel */}
        <div className="glass-card p-8 flex flex-col items-center text-center space-y-6 border border-white/5 bg-white/2 rounded-3xl relative overflow-hidden">
          
          <div className="space-y-2">
            <h1 className="font-display font-black text-3xl text-white">Live Recording Studio</h1>
            <p className="text-xs text-muted-foreground">Capture high-fidelity vocal biomarkers in real-time</p>
          </div>

          {/* Real-time Spectrum canvas display */}
          <div className="w-full h-32 border border-white/5 bg-[#0B0F19] rounded-2xl overflow-hidden relative flex items-center justify-center">
            {recording ? (
              <canvas ref={canvasRef} width={400} height={120} className="w-full h-full" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground text-xs">
                <Activity className="w-8 h-8 opacity-40 animate-pulse" />
                <span>Microphone inactive. Press start below.</span>
              </div>
            )}
            
            {recording && (
              <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full text-[10px] text-rose-400 font-bold tracking-wider animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> LIVE: {timer}s
              </div>
            )}
          </div>

          {/* Trigger controls */}
          <div className="flex gap-4">
            <button
              onClick={recording ? stopRecording : startRecording}
              className={`p-5 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 duration-300 ${
                recording 
                  ? "bg-rose-500 text-white shadow-rose-500/30" 
                  : "bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-blue-500/20"
              }`}
            >
              {recording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>

            {file && !recording && (
              <button
                onClick={handleAnalyse}
                disabled={loading}
                className="btn-neon text-sm px-6 py-4 flex items-center gap-2 rounded-2xl"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Run AI Diagnostics"}
              </button>
            )}
          </div>

          {/* Errors log */}
          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl w-full">
              {error}
            </div>
          )}

          {/* Result Outcome Details Panel */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full p-5 border border-white/5 bg-white/2 rounded-2xl text-left space-y-4"
              >
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Classification Outcome</h3>
                
                <div className={`p-4 rounded-xl flex items-center gap-3 border ${
                  result.prediction.includes("Detected") 
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-400" 
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                }`}>
                  {result.prediction.includes("Detected") ? <ShieldAlert className="w-6 h-6" /> : <CheckCircle className="w-6 h-6" />}
                  <div>
                    <p className="font-display font-black text-lg">{result.prediction}</p>
                    <p className="text-[10px] opacity-80">Risk level: {result.risk_level} • certainty {(result.confidence * 100).toFixed(0)}%</p>
                  </div>
                </div>

                <div className="text-xs space-y-1.5">
                  <div className="flex justify-between"><span className="text-muted-foreground">Local Jitter:</span><span className="font-mono text-white">{(result.features.jitter_local * 100).toFixed(3)}%</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Local Shimmer:</span><span className="font-mono text-white">{(result.features.shimmer_local * 100).toFixed(3)}%</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Harmonics-to-Noise (HNR):</span><span className="font-mono text-white">{result.features.hnr.toFixed(2)} dB</span></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </div>
  );
}

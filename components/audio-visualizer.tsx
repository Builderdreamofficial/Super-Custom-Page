"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { useLocale } from "@/hooks/use-locale";

interface AudioVisualizerProps {
  src: string;
  accent: string;
}

export function AudioVisualizer({ src, accent }: AudioVisualizerProps) {
  const { t } = useLocale();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  useEffect(() => {
    if (!src) {
      return;
    }

    const nextAudioElement = audioRef.current;
    const nextCanvasElement = canvasRef.current;

    if (!nextAudioElement || !nextCanvasElement || !nextCanvasElement.parentElement) {
      return;
    }

    const audioElement = nextAudioElement;
    const canvasElement = nextCanvasElement;
    const canvasHost = nextCanvasElement.parentElement;

    let mounted = true;

    function ensureAudioGraph() {
      if (audioContextRef.current && analyserRef.current) {
        return;
      }

      const context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;

      const sourceNode = context.createMediaElementSource(audioElement);
      sourceNode.connect(analyser);
      analyser.connect(context.destination);

      audioContextRef.current = context;
      analyserRef.current = analyser;
      sourceRef.current = sourceNode;
    }

    function resizeCanvas() {
      const ratio = window.devicePixelRatio || 1;
      const { width, height } = canvasHost.getBoundingClientRect();
      canvasElement.width = Math.max(1, Math.floor(width * ratio));
      canvasElement.height = Math.max(1, Math.floor(height * ratio));
      canvasElement.style.width = `${width}px`;
      canvasElement.style.height = `${height}px`;
      const context = canvasElement.getContext("2d");

      context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      const analyser = analyserRef.current;
      const context = canvasElement.getContext("2d");

      if (!analyser || !context) {
        animationFrameRef.current = window.requestAnimationFrame(draw);
        return;
      }

      const { width, height } = canvasHost.getBoundingClientRect();
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(data);

      context.clearRect(0, 0, width, height);

      const barCount = 56;
      const spacing = width / barCount;

      for (let index = 0; index < barCount; index += 1) {
        const value = data[index * 2] || 0;
        const normalized = value / 255;
        const barHeight = Math.max(8, normalized * height * 0.85);
        const x = index * spacing;
        const y = height - barHeight;

        context.fillStyle = accent;
        context.shadowBlur = 22;
        context.shadowColor = accent;
        context.globalAlpha = 0.18 + normalized * 0.9;
        context.fillRect(x, y, Math.max(4, spacing - 4), barHeight);
      }

      context.globalAlpha = 1;
      animationFrameRef.current = window.requestAnimationFrame(draw);
    }

    async function tryAutoplay() {
      try {
        ensureAudioGraph();
        await audioContextRef.current?.resume();
        await audioElement.play();

        if (!mounted) {
          return;
        }

        setIsPlaying(true);
        setAutoplayBlocked(false);
      } catch {
        if (mounted) {
          setAutoplayBlocked(true);
        }
      }
    }

    resizeCanvas();
    resizeObserverRef.current = new ResizeObserver(resizeCanvas);
    resizeObserverRef.current.observe(canvasHost);
    animationFrameRef.current = window.requestAnimationFrame(draw);
    void tryAutoplay();

    return () => {
      mounted = false;

      if (animationFrameRef.current) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }

      resizeObserverRef.current?.disconnect();
      sourceRef.current?.disconnect();
      analyserRef.current?.disconnect();
      void audioContextRef.current?.close();
      resizeObserverRef.current = null;
      sourceRef.current = null;
      analyserRef.current = null;
      audioContextRef.current = null;
    };
  }, [src, accent]);

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    if (audio.paused) {
      try {
        await audioContextRef.current?.resume();
        await audio.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
      } catch {
        setAutoplayBlocked(true);
      }
      return;
    }

    audio.pause();
    setIsPlaying(false);
  }

  function toggleMute() {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  }

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/50 p-4 shadow-neon">
      <audio
        ref={audioRef}
        src={src}
        loop
        autoPlay
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="hidden"
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.16),transparent_55%)]" />
      <div className="relative h-56 overflow-hidden rounded-[1.5rem] border border-white/5 bg-slate-950/60 md:h-72">
        <canvas ref={canvasRef} className="h-full w-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-full border border-white/10 bg-black/35 px-3 py-2 text-xs uppercase tracking-[0.3em] text-white/70 backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.8)]" />
          {t("profile.nowPlaying")}
        </div>
      </div>

      <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-white/60">
          {autoplayBlocked ? t("profile.listen") : ""}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlayback}
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-full border transition",
              isPlaying
                ? "border-cyan-300/50 bg-cyan-300/15 text-cyan-100"
                : "border-white/15 bg-white/5 text-white/80 hover:border-cyan-300/40 hover:text-cyan-100"
            )}
            aria-label={isPlaying ? "Pause music" : "Play music"}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-white/25 hover:text-white"
            aria-label={isMuted ? "Unmute music" : "Mute music"}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

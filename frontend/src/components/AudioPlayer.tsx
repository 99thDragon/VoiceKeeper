"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface AudioPlayerProps {
  src: string;
  downloadFilename?: string;
  compact?: boolean;
}

export default function AudioPlayer({
  src,
  downloadFilename,
  compact = false,
}: AudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<import("wavesurfer.js").default | null>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  const initWaveSurfer = useCallback(async () => {
    if (!containerRef.current) return;

    // Destroy previous instance
    if (wavesurferRef.current) {
      wavesurferRef.current.destroy();
      wavesurferRef.current = null;
    }

    setReady(false);
    setError(false);
    setPlaying(false);
    setCurrentTime(0);

    try {
      const WaveSurfer = (await import("wavesurfer.js")).default;

      const ws = WaveSurfer.create({
        container: containerRef.current,
        waveColor: "#94a3b8",
        progressColor: "#3b82f6",
        cursorColor: "#3b82f6",
        barWidth: 2,
        barGap: 1,
        barRadius: 2,
        height: compact ? 32 : 48,
        normalize: true,
        url: src,
      });

      ws.on("ready", () => {
        setDuration(ws.getDuration());
        setReady(true);
      });

      ws.on("timeupdate", (time: number) => {
        setCurrentTime(time);
      });

      ws.on("play", () => setPlaying(true));
      ws.on("pause", () => setPlaying(false));
      ws.on("finish", () => {
        setPlaying(false);
        setCurrentTime(0);
      });

      ws.on("error", () => {
        setError(true);
        setReady(false);
      });

      wavesurferRef.current = ws;
    } catch {
      setError(true);
    }
  }, [src, compact]);

  useEffect(() => {
    initWaveSurfer();
    return () => {
      wavesurferRef.current?.destroy();
      wavesurferRef.current = null;
    };
  }, [initWaveSurfer]);

  function togglePlay() {
    wavesurferRef.current?.playPause();
  }

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  if (error) {
    return (
      <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
        <audio controls src={src} className="w-full" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-800">
      <div className="flex items-center gap-3">
        {/* Play/Pause button */}
        <button
          onClick={togglePlay}
          disabled={!ready}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <rect x="5" y="4" width="3" height="12" rx="1" />
              <rect x="12" y="4" width="3" height="12" rx="1" />
            </svg>
          ) : (
            <svg className="h-4 w-4 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
              <polygon points="6,4 16,10 6,16" />
            </svg>
          )}
        </button>

        {/* Waveform */}
        <div className="flex-1 min-w-0">
          <div ref={containerRef} />
        </div>

        {/* Duration */}
        <span className="flex-shrink-0 text-xs text-gray-500 tabular-nums">
          {ready ? `${formatTime(currentTime)} / ${formatTime(duration)}` : "..."}
        </span>
      </div>

      {/* Download link */}
      {downloadFilename && ready && (
        <div className="mt-2 flex justify-end">
          <a
            href={src}
            download={downloadFilename}
            className="text-xs text-blue-600 hover:underline dark:text-blue-400"
          >
            Download
          </a>
        </div>
      )}
    </div>
  );
}

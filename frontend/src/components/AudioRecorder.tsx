"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => Promise<void>;
  disabled?: boolean;
  /** Increment this to reset the recorder for the next sample */
  resetKey?: number;
}

export default function AudioRecorder({
  onRecordingComplete,
  disabled = false,
  resetKey = 0,
}: AudioRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [level, setLevel] = useState(0);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0); // 3, 2, 1, 0 (0 = not counting)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastBlobRef = useRef<Blob | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  // Helper to safely revoke and clear the current blob URL
  function revokeAudioUrl() {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }

  // Reset the recorder when resetKey changes (after successful upload)
  useEffect(() => {
    revokeAudioUrl();
    setAudioUrl(null);
    setDuration(0);
    setLevel(0);
    setSubmitting(false);
    setCountdown(0);
    lastBlobRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      revokeAudioUrl();
      cancelAnimationFrame(animFrameRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const updateLevel = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;
    const data = new Uint8Array(analyser.fftSize);
    analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      const val = (data[i] - 128) / 128;
      sum += val * val;
    }
    setLevel(Math.sqrt(sum / data.length));
    animFrameRef.current = requestAnimationFrame(updateLevel);
  }, []);

  function beginCountdown() {
    // Clear any previous recording preview
    revokeAudioUrl();
    setAudioUrl(null);
    lastBlobRef.current = null;

    let count = 3;
    setCountdown(count);
    if (countdownRef.current) clearInterval(countdownRef.current);

    countdownRef.current = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        // Countdown finished — start recording
        if (countdownRef.current) clearInterval(countdownRef.current);
        countdownRef.current = null;
        setCountdown(0);
        actuallyStartRecording();
      } else {
        setCountdown(count);
      }
    }, 1000);
  }

  function cancelCountdown() {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setCountdown(0);
  }

  async function actuallyStartRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: 44100,
        },
      });
      streamRef.current = stream;

      // Set up analyser for level metering
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Start media recorder — pick best supported format
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/ogg",
      ].find((m) => MediaRecorder.isTypeSupported(m)) || "";

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mediaRecorder.mimeType });
        lastBlobRef.current = blob;
        revokeAudioUrl();
        const url = URL.createObjectURL(blob);
        audioUrlRef.current = url;
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
        audioCtx.close().catch(() => {});
        cancelAnimationFrame(animFrameRef.current);
        setLevel(0);
      };

      mediaRecorder.start(100);
      setRecording(true);
      setCountdown(0);
      setDuration(0);
      setPermissionDenied(false);

      // Duration timer
      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);

      // Level metering
      updateLevel();
    } catch {
      setCountdown(0);
      setPermissionDenied(true);
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }

  async function handleUse() {
    if (!lastBlobRef.current) return;
    setSubmitting(true);
    try {
      await onRecordingComplete(lastBlobRef.current);
      // Parent will increment resetKey on success, which triggers the reset effect
    } catch {
      // Parent handles the error display
      setSubmitting(false);
    }
  }

  function handleDiscard() {
    revokeAudioUrl();
    setAudioUrl(null);
    lastBlobRef.current = null;
    setDuration(0);
  }

  function formatTime(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  if (permissionDenied) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
        <p className="font-medium">Microphone access denied</p>
        <p className="mt-1">
          Please allow microphone access in your browser settings and refresh the page.
        </p>
        <button
          onClick={() => {
            setPermissionDenied(false);
            beginCountdown();
          }}
          className="mt-2 text-xs underline hover:no-underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Countdown overlay */}
      {countdown > 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl bg-gray-50 py-6 dark:bg-gray-900">
          <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Get ready...
          </span>
          <span className="text-5xl font-bold tabular-nums text-blue-600">{countdown}</span>
          <button
            onClick={cancelCountdown}
            className="mt-1 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Level meter */}
      {recording && (
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 animate-pulse rounded-full bg-red-500" />
          <span className="text-sm font-medium text-red-600 dark:text-red-400">
            Recording {formatTime(duration)}
          </span>
          <div className="flex-1">
            <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-800">
              <div
                className="h-full rounded-full bg-red-500 transition-all duration-100"
                style={{ width: `${Math.min(level * 300, 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-3">
        {!recording && !audioUrl && countdown === 0 ? (
          <button
            onClick={beginCountdown}
            disabled={disabled || submitting}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="6" />
            </svg>
            Record
          </button>
        ) : recording ? (
          <button
            onClick={stopRecording}
            className="flex items-center gap-2 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <rect x="5" y="5" width="10" height="10" rx="1" />
            </svg>
            Stop
          </button>
        ) : null}

        {audioUrl && !recording && countdown === 0 && (
          <>
            <button
              onClick={handleUse}
              disabled={disabled || submitting}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="opacity-75" />
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Use this recording
                </>
              )}
            </button>
            <button
              onClick={handleDiscard}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-900"
            >
              Discard
            </button>
            <button
              onClick={beginCountdown}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-900"
            >
              Re-record
            </button>
          </>
        )}
      </div>

      {/* Playback preview */}
      {audioUrl && !recording && countdown === 0 && (
        <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900">
          <p className="mb-2 text-xs text-gray-500">Preview your recording:</p>
          <audio key={audioUrl} controls src={audioUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}

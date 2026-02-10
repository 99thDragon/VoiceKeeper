"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { getVoiceProfile, listSamples, uploadSample, deleteSample } from "@/lib/api";
import AudioRecorder from "@/components/AudioRecorder";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const SAMPLE_PROMPTS = [
  "The quick brown fox jumps over the lazy dog.",
  "She sells seashells by the seashore every morning.",
  "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
  "Please call me back when you get a chance, thank you.",
  "I had a wonderful time at the park with my family yesterday.",
  "The weather forecast says it will be sunny and warm tomorrow.",
  "Could you please pass me the salt and pepper?",
  "I'm really excited about the new project we're working on.",
  "The meeting is scheduled for three thirty in the afternoon.",
  "Happy birthday! I hope you have an amazing day.",
  "I need to pick up some groceries on my way home from work.",
  "That was one of the best movies I have ever seen.",
  "Do you know what time the store closes tonight?",
  "I just finished reading a really interesting book about history.",
  "The children were playing happily in the garden all afternoon.",
  "Can you believe how fast this year has gone by?",
  "I would like to order a large coffee with cream and sugar.",
  "My favorite season is autumn because of the beautiful colors.",
  "Remember to lock the door before you leave the house.",
  "The concert was absolutely incredible, I loved every minute.",
  "What would you like to have for dinner tonight?",
  "I have a doctor's appointment at nine o'clock tomorrow morning.",
  "Technology has changed the way we communicate with each other.",
  "The sunset over the ocean was breathtaking and peaceful.",
  "I'm sorry, I didn't catch what you said. Could you repeat that?",
  "Learning a new language takes patience and consistent practice.",
  "The temperature today is seventy-two degrees Fahrenheit.",
  "I've been thinking about taking a vacation next month.",
  "This recipe calls for two cups of flour and one cup of sugar.",
  "Traffic on the highway is always terrible during rush hour.",
];

interface Sample {
  id: number;
  original_filename: string;
  duration_seconds: number | null;
  transcript: string | null;
  audio_url: string | null;
}

function RecordPageContent() {
  const searchParams = useSearchParams();
  const voiceId = searchParams.get("voiceId");

  const [profileName, setProfileName] = useState("");
  const [samples, setSamples] = useState<Sample[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [recorderResetKey, setRecorderResetKey] = useState(0);
  const [playingSampleId, setPlayingSampleId] = useState<number | null>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!voiceId) return;
    const id = parseInt(voiceId);
    getVoiceProfile(id).then((p) => setProfileName(p.name)).catch(() => {});
    listSamples(id).then((s) => {
      setSamples(s);
      // Start at the next unrecorded prompt
      if (s.length < SAMPLE_PROMPTS.length) {
        setCurrentPrompt(s.length);
      }
    }).catch(() => {});
  }, [voiceId]);

  // Clean up success timer on unmount
  useEffect(() => {
    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, []);

  function showSuccess(msg: string) {
    setSuccess(msg);
    setError("");
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    successTimerRef.current = setTimeout(() => setSuccess(""), 4000);
  }

  async function submitAudio(file: File) {
    if (!voiceId) return;
    setUploading(true);
    setError("");
    setSuccess("");
    try {
      await uploadSample(
        parseInt(voiceId),
        file,
        SAMPLE_PROMPTS[currentPrompt]
      );
      const updated = await listSamples(parseInt(voiceId));
      setSamples(updated);

      showSuccess(`Sample ${updated.length} uploaded successfully!`);

      // Auto-advance to next prompt
      if (currentPrompt < SAMPLE_PROMPTS.length - 1) {
        setCurrentPrompt((prev) => prev + 1);
      }

      // Reset the recorder component so user can record again
      setRecorderResetKey((k) => k + 1);
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as { response?: { data?: { detail?: string } } };
        setError(axiosErr.response?.data?.detail || "Upload failed.");
      } else {
        setError("Failed to upload sample. Please try again.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.length) return;
    await submitAudio(e.target.files[0]);
    // Reset the file input so the same file can be re-selected
    e.target.value = "";
  }

  async function handleRecordingComplete(blob: Blob) {
    // Use the blob's actual MIME type to pick the right file extension
    const ext = blob.type.includes("ogg") ? ".ogg" : ".webm";
    const file = new File([blob], `recording-${Date.now()}${ext}`, {
      type: blob.type || "audio/webm",
    });
    await submitAudio(file);
  }

  async function handleDeleteSample(sampleId: number) {
    if (!voiceId) return;
    try {
      await deleteSample(parseInt(voiceId), sampleId);
      const updated = await listSamples(parseInt(voiceId));
      setSamples(updated);
    } catch {
      setError("Failed to delete sample.");
    }
  }

  function formatDuration(seconds: number | null) {
    if (!seconds) return "--";
    return `${seconds.toFixed(1)}s`;
  }

  const isComplete = samples.length >= SAMPLE_PROMPTS.length;
  const hasMinimum = samples.length >= 3;

  if (!voiceId) {
    return (
      <div>
        <h1 className="text-3xl font-bold">Record Voice Samples</h1>
        <p className="mt-4 text-gray-600 dark:text-gray-400">
          Please select a voice profile first from the{" "}
          <Link href="/voices" className="text-blue-600 hover:underline dark:text-blue-400">
            Voices page
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Record Voice Samples</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Recording for: <span className="font-medium">{profileName}</span>
          </p>
        </div>
        {hasMinimum && (
          <Link
            href={`/voices`}
            className="rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Done — Train Voice
          </Link>
        )}
      </div>

      {/* Progress */}
      <div className="mt-6">
        <div className="flex items-center justify-between text-sm">
          <span>
            {samples.length} / {SAMPLE_PROMPTS.length} samples recorded
            {hasMinimum && !isComplete && (
              <span className="ml-2 text-green-600 dark:text-green-400">
                (minimum reached — you can train now or keep recording)
              </span>
            )}
            {isComplete && (
              <span className="ml-2 text-green-600 dark:text-green-400">
                All samples recorded!
              </span>
            )}
          </span>
          <span>
            {Math.round((samples.length / SAMPLE_PROMPTS.length) * 100)}%
          </span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-gray-800">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{
              width: `${(samples.length / SAMPLE_PROMPTS.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Success / Error messages */}
      {success && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-400">
          <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {success}
        </div>
      )}
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* Current prompt */}
      {!isComplete && (
        <div className="mt-6 rounded-xl border border-gray-200 p-6 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Prompt {currentPrompt + 1} of {SAMPLE_PROMPTS.length}
            </span>
            <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-300">
              Read aloud
            </span>
          </div>
          <p className="mt-3 text-xl font-medium leading-relaxed">
            &ldquo;{SAMPLE_PROMPTS[currentPrompt]}&rdquo;
          </p>

          {/* Browser recording */}
          <div className="mt-6">
            <AudioRecorder
              onRecordingComplete={handleRecordingComplete}
              disabled={uploading}
              resetKey={recorderResetKey}
            />
          </div>

          {/* Or upload a file */}
          <div className="mt-4 flex items-center gap-4">
            <span className="text-xs text-gray-400">or</span>
            <label className="cursor-pointer rounded-lg border border-gray-300 px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-900">
              {uploading ? "Uploading..." : "Upload file instead"}
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <span className="text-xs text-gray-400">WAV, MP3, M4A, WebM</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      {!isComplete && (
        <div className="mt-4 flex justify-between">
          <button
            onClick={() => setCurrentPrompt((p) => Math.max(0, p - 1))}
            disabled={currentPrompt === 0}
            className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-30"
          >
            &larr; Previous prompt
          </button>
          <button
            onClick={() =>
              setCurrentPrompt((p) =>
                Math.min(SAMPLE_PROMPTS.length - 1, p + 1)
              )
            }
            disabled={currentPrompt === SAMPLE_PROMPTS.length - 1}
            className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-30"
          >
            Skip / Next prompt &rarr;
          </button>
        </div>
      )}

      {/* Recorded samples list */}
      {samples.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">
            Recorded Samples ({samples.length})
          </h2>
          <div className="mt-3 space-y-2">
            {samples.map((s, i) => (
              <div
                key={s.id}
                className="rounded-lg border border-gray-100 px-4 py-3 dark:border-gray-800"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-medium text-green-700 dark:bg-green-900 dark:text-green-300">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {s.transcript || s.original_filename}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDuration(s.duration_seconds)} &middot; {s.original_filename}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    {s.audio_url && (
                      <button
                        onClick={() => setPlayingSampleId(playingSampleId === s.id ? null : s.id)}
                        className="text-xs text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {playingSampleId === s.id ? "Hide" : "Play"}
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteSample(s.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                {playingSampleId === s.id && s.audio_url && (
                  <div className="mt-2">
                    <audio
                      autoPlay
                      controls
                      src={`${API_BASE_URL}${s.audio_url}`}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-8 rounded-xl bg-gray-50 p-5 dark:bg-gray-900">
        <h3 className="text-sm font-semibold">Recording Tips</h3>
        <ul className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-400">
          <li>&bull; Record in a quiet room with minimal background noise</li>
          <li>&bull; Speak clearly and at your normal pace</li>
          <li>&bull; Keep the microphone about 6 inches from your mouth</li>
          <li>&bull; Try to be consistent in volume across all samples</li>
          <li>&bull; Minimum 3 samples needed, but 10+ recommended for best quality</li>
        </ul>
      </div>
    </div>
  );
}

export default function RecordPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <RecordPageContent />
    </Suspense>
  );
}

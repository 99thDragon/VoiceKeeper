"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { generateSpeech, listVoiceProfiles } from "@/lib/api";
import AudioPlayer from "@/components/AudioPlayer";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface VoiceProfile {
  id: number;
  name: string;
  training_status: string;
}

interface GenerationResult {
  id: number;
  text: string;
  audioUrl: string;
}

function GeneratePageContent() {
  const searchParams = useSearchParams();
  const voiceIdParam = searchParams.get("voiceId");

  const [profiles, setProfiles] = useState<VoiceProfile[]>([]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<number | null>(
    voiceIdParam ? parseInt(voiceIdParam) : null
  );
  const [text, setText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<GenerationResult[]>([]);

  useEffect(() => {
    listVoiceProfiles().then(setProfiles).catch(() => {});
  }, []);

  useEffect(() => {
    if (voiceIdParam) {
      setSelectedVoiceId(parseInt(voiceIdParam));
    }
  }, [voiceIdParam]);

  async function handleGenerate() {
    if (!selectedVoiceId || !text.trim()) return;
    setGenerating(true);
    setError("");
    try {
      const result = await generateSpeech(selectedVoiceId, text.trim());
      const audioUrl = `${API_BASE_URL}${result.audio_url}`;
      setHistory((prev) => [
        { id: result.id, text: text.trim(), audioUrl },
        ...prev,
      ]);
      setText("");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Generation failed";
      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as { response?: { data?: { detail?: string } } };
        setError(axiosErr.response?.data?.detail || message);
      } else {
        setError(message);
      }
    } finally {
      setGenerating(false);
    }
  }

  const readyProfiles = profiles.filter(
    (p) => p.training_status === "completed"
  );

  const selectedProfile = profiles.find((p) => p.id === selectedVoiceId);

  return (
    <div>
      <h1 className="text-3xl font-bold">Generate Speech</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Type any text and hear it spoken in your voice.
      </p>

      {/* Voice selector */}
      <div className="mt-8">
        <label className="block text-sm font-medium">Select Voice</label>
        {readyProfiles.length === 0 ? (
          <div className="mt-3 rounded-xl border-2 border-dashed border-gray-200 p-6 text-center dark:border-gray-800">
            <svg className="mx-auto h-8 w-8 text-gray-300 dark:text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
            </svg>
            <p className="mt-2 text-sm text-gray-500">
              No trained voices available yet.
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Record samples and train a voice model first.
            </p>
          </div>
        ) : (
          <select
            value={selectedVoiceId || ""}
            onChange={(e) => setSelectedVoiceId(parseInt(e.target.value))}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">Choose a voice...</option>
            {readyProfiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Text input */}
      <div className="mt-6">
        <label className="block text-sm font-medium">Text to Speak</label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              handleGenerate();
            }
          }}
          placeholder="Type the text you want to hear spoken in your voice..."
          rows={4}
          maxLength={1000}
          className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-900"
        />
        <div className="mt-1 flex items-center justify-between text-xs text-gray-400">
          <span>Ctrl+Enter to generate</span>
          <span>{text.length}/1000</span>
        </div>
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={generating || !selectedVoiceId || !text.trim()}
        className="mt-4 flex items-center gap-2 rounded-lg bg-gray-900 px-8 py-2.5 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
      >
        {generating ? (
          <>
            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="opacity-75" />
            </svg>
            Generating...
          </>
        ) : (
          "Generate Speech"
        )}
      </button>

      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          <svg className="h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {/* Generation history */}
      {history.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">
            Generated Audio ({history.length})
          </h2>
          <div className="mt-4 space-y-4">
            {history.map((item) => (
              <div key={item.id} className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  &ldquo;{item.text}&rdquo;
                  {selectedProfile && (
                    <span className="ml-2 text-xs text-gray-400">
                      &mdash; {selectedProfile.name}
                    </span>
                  )}
                </p>
                <AudioPlayer
                  src={item.audioUrl}
                  downloadFilename={`voicekeeper-${item.id}.wav`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function GeneratePage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <GeneratePageContent />
    </Suspense>
  );
}

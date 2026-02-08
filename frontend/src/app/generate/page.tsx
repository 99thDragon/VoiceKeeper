"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { generateSpeech, listVoiceProfiles } from "@/lib/api";

interface VoiceProfile {
  id: number;
  name: string;
  training_status: string;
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
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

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
    setAudioUrl(null);
    try {
      const result = await generateSpeech(selectedVoiceId, text.trim());
      setAudioUrl(result.audio_url);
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
          <p className="mt-2 text-sm text-gray-500">
            No trained voices available. Record samples and train a model first.
          </p>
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
          placeholder="Type the text you want to hear spoken in your voice..."
          rows={4}
          className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-900"
        />
      </div>

      {/* Generate button */}
      <button
        onClick={handleGenerate}
        disabled={generating || !selectedVoiceId || !text.trim()}
        className="mt-4 rounded-lg bg-gray-900 px-8 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
      >
        {generating ? "Generating..." : "Generate Speech"}
      </button>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Audio player */}
      {audioUrl && (
        <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
          <audio controls src={audioUrl} className="w-full" />
          <a
            href={audioUrl}
            download
            className="mt-3 inline-block text-sm text-blue-600 hover:underline dark:text-blue-400"
          >
            Download audio
          </a>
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

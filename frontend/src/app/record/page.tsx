"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { getVoiceProfile, listSamples, uploadSample } from "@/lib/api";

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

function RecordPageContent() {
  const searchParams = useSearchParams();
  const voiceId = searchParams.get("voiceId");

  const [profileName, setProfileName] = useState("");
  const [samples, setSamples] = useState<{ id: number; original_filename: string }[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!voiceId) return;
    const id = parseInt(voiceId);
    getVoiceProfile(id).then((p) => setProfileName(p.name)).catch(() => {});
    listSamples(id).then((s) => setSamples(s)).catch(() => {});
  }, [voiceId]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    if (!voiceId || !e.target.files?.length) return;
    setUploading(true);
    setError("");
    try {
      const file = e.target.files[0];
      await uploadSample(
        parseInt(voiceId),
        file,
        SAMPLE_PROMPTS[currentPrompt]
      );
      const updated = await listSamples(parseInt(voiceId));
      setSamples(updated);
      if (currentPrompt < SAMPLE_PROMPTS.length - 1) {
        setCurrentPrompt((prev) => prev + 1);
      }
    } catch {
      setError("Failed to upload sample. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  if (!voiceId) {
    return (
      <div>
        <h1 className="text-3xl font-bold">Record Voice Samples</h1>
        <p className="mt-4 text-gray-600 dark:text-gray-400">
          Please select a voice profile first from the{" "}
          <a href="/voices" className="text-blue-600 hover:underline dark:text-blue-400">
            Voices page
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Record Voice Samples</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Recording for: <span className="font-medium">{profileName}</span>
      </p>

      {/* Progress */}
      <div className="mt-6">
        <div className="flex items-center justify-between text-sm">
          <span>
            {samples.length} / {SAMPLE_PROMPTS.length} samples recorded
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

      {/* Current prompt */}
      <div className="mt-8 rounded-xl border border-gray-200 p-6 dark:border-gray-800">
        <span className="text-sm text-gray-500">
          Prompt {currentPrompt + 1} of {SAMPLE_PROMPTS.length}
        </span>
        <p className="mt-2 text-xl font-medium">
          &ldquo;{SAMPLE_PROMPTS[currentPrompt]}&rdquo;
        </p>

        <div className="mt-6 flex items-center gap-4">
          <label className="cursor-pointer rounded-lg bg-gray-900 px-6 py-2 text-sm font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200">
            {uploading ? "Uploading..." : "Upload Audio File"}
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <span className="text-sm text-gray-500">WAV, MP3, or M4A</span>
        </div>

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

        <p className="mt-4 text-xs text-gray-400">
          Browser recording component coming soon. For now, upload pre-recorded files.
        </p>
      </div>

      {/* Navigation */}
      <div className="mt-4 flex justify-between">
        <button
          onClick={() => setCurrentPrompt((p) => Math.max(0, p - 1))}
          disabled={currentPrompt === 0}
          className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-30"
        >
          Previous prompt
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
          Skip / Next prompt
        </button>
      </div>

      {/* Recorded samples list */}
      {samples.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold">Recorded Samples</h2>
          <ul className="mt-3 space-y-2">
            {samples.map((s, i) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-2 text-sm dark:border-gray-800"
              >
                <span>
                  {i + 1}. {s.original_filename}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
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

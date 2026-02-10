"use client";

import { useEffect, useState } from "react";
import {
  createVoiceProfile,
  deleteVoiceProfile,
  listVoiceProfiles,
  trainVoice,
} from "@/lib/api";
import VoiceCard from "@/components/VoiceCard";

interface VoiceProfile {
  id: number;
  name: string;
  description: string | null;
  training_status: string;
  sample_count: number;
  created_at: string;
}

export default function VoicesPage() {
  const [profiles, setProfiles] = useState<VoiceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [trainingId, setTrainingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadProfiles() {
    try {
      const data = await listVoiceProfiles();
      setProfiles(data);
    } catch {
      setError("Failed to load voice profiles.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  // Auto-clear success message
  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(t);
  }, [success]);

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    setError("");
    try {
      await createVoiceProfile(newName.trim(), newDesc.trim() || undefined);
      setNewName("");
      setNewDesc("");
      setSuccess("Voice profile created!");
      await loadProfiles();
    } catch {
      setError("Failed to create profile. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this voice profile and all its samples?")) return;
    setError("");
    try {
      await deleteVoiceProfile(id);
      setSuccess("Voice profile deleted.");
      await loadProfiles();
    } catch {
      setError("Failed to delete profile.");
    }
  }

  async function handleTrain(id: number) {
    setTrainingId(id);
    setError("");
    try {
      await trainVoice(id);
      setSuccess("Voice model is ready! You can now generate speech.");
      await loadProfiles();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const axiosErr = err as { response?: { data?: { detail?: string } } };
        setError(
          axiosErr.response?.data?.detail ||
            "Training failed. Make sure you have at least 3 recorded samples."
        );
      } else {
        setError("Training failed. Make sure you have at least 3 recorded samples.");
      }
    } finally {
      setTrainingId(null);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Voice Profiles</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Create and manage your voice profiles.
      </p>

      {/* Create new profile */}
      <div className="mt-8 rounded-xl border border-gray-200 p-5 dark:border-gray-800">
        <h2 className="text-sm font-semibold">Create New Profile</h2>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Profile name (e.g. My Voice)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
          />
          <button
            onClick={handleCreate}
            disabled={creating || !newName.trim()}
            className="rounded-lg bg-gray-900 px-6 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
          >
            {creating ? "Creating..." : "Create"}
          </button>
        </div>
      </div>

      {/* Messages */}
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

      {/* Profiles list */}
      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-gray-500">
          <svg className="h-5 w-5 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="opacity-75" />
          </svg>
          Loading profiles...
        </div>
      ) : profiles.length === 0 ? (
        <div className="mt-8 rounded-xl border-2 border-dashed border-gray-200 p-10 text-center dark:border-gray-800">
          <svg className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
          </svg>
          <p className="mt-4 text-gray-500">No voice profiles yet.</p>
          <p className="mt-1 text-sm text-gray-400">
            Create one above to get started.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => (
            <VoiceCard
              key={profile.id}
              id={profile.id}
              name={profile.name}
              description={profile.description}
              trainingStatus={profile.training_status}
              sampleCount={profile.sample_count}
              createdAt={profile.created_at}
              onTrain={handleTrain}
              onDelete={handleDelete}
              training={trainingId === profile.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}

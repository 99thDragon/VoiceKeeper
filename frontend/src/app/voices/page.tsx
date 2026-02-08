"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createVoiceProfile, deleteVoiceProfile, listVoiceProfiles } from "@/lib/api";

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
  const [creating, setCreating] = useState(false);

  async function loadProfiles() {
    try {
      const data = await listVoiceProfiles();
      setProfiles(data);
    } catch {
      console.error("Failed to load profiles");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await createVoiceProfile(newName.trim());
      setNewName("");
      await loadProfiles();
    } catch {
      console.error("Failed to create profile");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this voice profile and all its samples?")) return;
    try {
      await deleteVoiceProfile(id);
      await loadProfiles();
    } catch {
      console.error("Failed to delete profile");
    }
  }

  const statusColors: Record<string, string> = {
    pending: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    processing: "bg-yellow-100 text-yellow-700",
    training: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <h1 className="text-3xl font-bold">Voice Profiles</h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Create and manage your voice profiles.
      </p>

      {/* Create new profile */}
      <div className="mt-8 flex gap-3">
        <input
          type="text"
          placeholder="Profile name (e.g. My Voice)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
        />
        <button
          onClick={handleCreate}
          disabled={creating || !newName.trim()}
          className="rounded-lg bg-gray-900 px-6 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          {creating ? "Creating..." : "Create Profile"}
        </button>
      </div>

      {/* Profiles list */}
      {loading ? (
        <p className="mt-8 text-gray-500">Loading...</p>
      ) : profiles.length === 0 ? (
        <p className="mt-8 text-gray-500">
          No voice profiles yet. Create one above to get started.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="rounded-xl border border-gray-200 p-5 dark:border-gray-800"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{profile.name}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {profile.sample_count} sample{profile.sample_count !== 1 ? "s" : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[profile.training_status] || ""}`}
                >
                  {profile.training_status}
                </span>
              </div>
              <div className="mt-4 flex gap-3 text-sm">
                <Link
                  href={`/record?voiceId=${profile.id}`}
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  Record Samples
                </Link>
                {profile.training_status === "completed" && (
                  <Link
                    href={`/generate?voiceId=${profile.id}`}
                    className="text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Generate Speech
                  </Link>
                )}
                <button
                  onClick={() => handleDelete(profile.id)}
                  className="text-red-500 hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

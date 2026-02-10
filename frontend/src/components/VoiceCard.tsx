"use client";

import Link from "next/link";
import TrainingProgress from "./TrainingProgress";

interface VoiceCardProps {
  id: number;
  name: string;
  description?: string | null;
  trainingStatus: string;
  sampleCount: number;
  createdAt: string;
  onTrain: (id: number) => void;
  onDelete: (id: number) => void;
  training: boolean;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending: {
    label: "Pending",
    color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  },
  processing: {
    label: "Processing",
    color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300",
  },
  training: {
    label: "Training",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  },
  completed: {
    label: "Ready",
    color: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  },
  failed: {
    label: "Failed",
    color: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  },
};

export default function VoiceCard({
  id,
  name,
  description,
  trainingStatus,
  sampleCount,
  createdAt,
  onTrain,
  onDelete,
  training,
}: VoiceCardProps) {
  const status = STATUS_CONFIG[trainingStatus] || STATUS_CONFIG.pending;
  const canTrain =
    sampleCount >= 3 &&
    (trainingStatus === "pending" || trainingStatus === "failed");
  const isReady = trainingStatus === "completed";

  return (
    <div className="rounded-xl border border-gray-200 p-5 transition-shadow hover:shadow-md dark:border-gray-800">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold">{name}</h3>
          {description && (
            <p className="mt-0.5 truncate text-sm text-gray-500">{description}</p>
          )}
        </div>
        <span
          className={`flex-shrink-0 rounded-full px-3 py-1 text-xs font-medium ${status.color}`}
        >
          {status.label}
        </span>
      </div>

      {/* Stats */}
      <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
        <span className="flex items-center gap-1">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
          </svg>
          {sampleCount} sample{sampleCount !== 1 ? "s" : ""}
        </span>
        <span className="text-gray-300 dark:text-gray-700">|</span>
        <span>
          {new Date(createdAt).toLocaleDateString()}
        </span>
      </div>

      {/* Training progress for active states */}
      {(trainingStatus === "processing" || trainingStatus === "training") && (
        <TrainingProgress status={trainingStatus} />
      )}

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-4 dark:border-gray-800">
        <Link
          href={`/record?voiceId=${id}`}
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-900"
        >
          Record Samples
        </Link>

        {canTrain && (
          <button
            onClick={() => onTrain(id)}
            disabled={training}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {training ? "Training..." : "Train Voice"}
          </button>
        )}

        {isReady && (
          <Link
            href={`/generate?voiceId=${id}`}
            className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
          >
            Generate Speech
          </Link>
        )}

        <button
          onClick={() => onDelete(id)}
          className="ml-auto rounded-lg px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

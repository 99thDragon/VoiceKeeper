"use client";

interface TrainingProgressProps {
  status: string;
}

const STEPS = [
  { key: "processing", label: "Validating samples" },
  { key: "training", label: "Preparing voice model" },
  { key: "completed", label: "Ready to generate" },
];

export default function TrainingProgress({ status }: TrainingProgressProps) {
  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="mt-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-900">
      <div className="flex items-center gap-2 text-sm font-medium">
        <svg
          className="h-4 w-4 animate-spin text-blue-600"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            className="opacity-25"
          />
          <path
            d="M4 12a8 8 0 018-8"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            className="opacity-75"
          />
        </svg>
        <span>
          {status === "processing"
            ? "Validating samples..."
            : "Preparing voice model..."}
        </span>
      </div>

      {/* Step indicators */}
      <div className="mt-3 flex items-center gap-1">
        {STEPS.map((step, i) => {
          const isDone = i < currentIdx;
          const isCurrent = i === currentIdx;

          return (
            <div key={step.key} className="flex items-center gap-1">
              {i > 0 && (
                <div
                  className={`h-0.5 w-6 ${
                    isDone
                      ? "bg-green-500"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              )}
              <div className="flex items-center gap-1.5">
                <div
                  className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    isDone
                      ? "bg-green-500 text-white"
                      : isCurrent
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {isDone ? (
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </div>
                <span
                  className={`text-xs ${
                    isCurrent
                      ? "font-medium text-gray-900 dark:text-gray-100"
                      : "text-gray-400"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

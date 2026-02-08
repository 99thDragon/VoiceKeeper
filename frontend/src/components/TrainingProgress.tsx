// TrainingProgress component - to be implemented in Day 7
// Will handle: real-time training progress display, status updates
export default function TrainingProgress({ progress }: { progress: number }) {
  return (
    <div className="mt-4">
      <div className="flex justify-between text-sm">
        <span>Training</span>
        <span>{progress}%</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-gray-200 dark:bg-gray-800">
        <div
          className="h-full rounded-full bg-blue-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

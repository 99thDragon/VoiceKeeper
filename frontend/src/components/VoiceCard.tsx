// VoiceCard component - to be implemented in Day 10
// Will handle: voice profile display card with status, actions
export default function VoiceCard({ name, status }: { name: string; status: string }) {
  return (
    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
      <h3 className="font-semibold">{name}</h3>
      <span className="mt-1 text-sm text-gray-500">{status}</span>
    </div>
  );
}

// AudioPlayer component - to be implemented in Day 8-10
// Will handle: waveform visualization via Wavesurfer.js, play/pause, download
export default function AudioPlayer({ src }: { src: string }) {
  return (
    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-800">
      <audio controls src={src} className="w-full" />
    </div>
  );
}

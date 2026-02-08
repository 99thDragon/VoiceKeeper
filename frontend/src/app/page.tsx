import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center text-center">
      <h1 className="mt-16 text-5xl font-bold tracking-tight">
        Preserve Your Voice
      </h1>
      <p className="mt-4 max-w-xl text-lg text-gray-600 dark:text-gray-400">
        Record your voice, train a personalized AI model, and generate speech
        that sounds like you — anytime you need it.
      </p>

      <div className="mt-12 grid w-full max-w-3xl gap-6 sm:grid-cols-3">
        <StepCard
          step={1}
          title="Record"
          description="Read 30-50 short sentences to capture your unique voice."
          href="/record"
        />
        <StepCard
          step={2}
          title="Train"
          description="Our AI learns the patterns, tone, and character of your voice."
          href="/voices"
        />
        <StepCard
          step={3}
          title="Generate"
          description="Type any text and hear it spoken in your own voice."
          href="/generate"
        />
      </div>

      <div className="mt-16">
        <Link
          href="/voices"
          className="rounded-lg bg-gray-900 px-8 py-3 text-sm font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Get Started
        </Link>
      </div>
    </div>
  );
}

function StepCard({
  step,
  title,
  description,
  href,
}: {
  step: number;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-gray-200 p-6 text-left transition-colors hover:border-gray-400 dark:border-gray-800 dark:hover:border-gray-600"
    >
      <span className="text-sm font-medium text-gray-400">Step {step}</span>
      <h2 className="mt-1 text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        {description}
      </p>
    </Link>
  );
}

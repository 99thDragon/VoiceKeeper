import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center text-center">
      {/* Hero */}
      <div className="mt-16">
        <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          AI Voice Preservation
        </span>
        <h1 className="mt-4 text-5xl font-bold tracking-tight sm:text-6xl">
          Preserve Your Voice
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-gray-600 dark:text-gray-400">
          Record your voice, train a personalized AI model, and generate speech
          that sounds like you &mdash; anytime you need it.
        </p>
      </div>

      {/* Steps */}
      <div className="mt-16 grid w-full max-w-3xl gap-6 sm:grid-cols-3">
        <StepCard
          step={1}
          title="Record"
          description="Read 30 short sentences to capture your unique voice."
          href="/record"
          icon={
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          }
        />
        <StepCard
          step={2}
          title="Train"
          description="Our AI learns the patterns, tone, and character of your voice."
          href="/voices"
          icon={
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
            </svg>
          }
        />
        <StepCard
          step={3}
          title="Generate"
          description="Type any text and hear it spoken in your own voice."
          href="/generate"
          icon={
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
            </svg>
          }
        />
      </div>

      {/* CTA */}
      <div className="mt-16">
        <Link
          href="/voices"
          className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-8 py-3 text-sm font-medium text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200"
        >
          Get Started
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>

      {/* Who is this for */}
      <div className="mt-20 w-full max-w-2xl rounded-xl bg-gray-50 p-8 text-left dark:bg-gray-900">
        <h2 className="text-lg font-semibold">Who is this for?</h2>
        <ul className="mt-4 space-y-3 text-sm text-gray-600 dark:text-gray-400">
          <li className="flex items-start gap-3">
            <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            People facing voice loss from conditions like ALS, cancer, or vocal cord damage
          </li>
          <li className="flex items-start gap-3">
            <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Anyone who wants to preserve their voice as a digital keepsake
          </li>
          <li className="flex items-start gap-3">
            <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Content creators looking for a personal text-to-speech solution
          </li>
        </ul>
      </div>
    </div>
  );
}

function StepCard({
  step,
  title,
  description,
  href,
  icon,
}: {
  step: number;
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-gray-200 p-6 text-left transition-all hover:border-blue-300 hover:shadow-md dark:border-gray-800 dark:hover:border-blue-800"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-400">Step {step}</span>
        <span className="text-gray-300 transition-colors group-hover:text-blue-500 dark:text-gray-700">
          {icon}
        </span>
      </div>
      <h2 className="mt-3 text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        {description}
      </p>
    </Link>
  );
}

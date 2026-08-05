import Link from "next/link";

const currentFocus = [
  "Claude Code",
  "Cursor",
  "Harness Engineering",
  "Loop Engineering",
  "AI Agent Workflows",
  "LLM Integration",
];

const backendExpertise = [
  "Python",
  "Node.js",
  "API Design",
  "Business Workflow Automation",
  "AI Operations Integration",
  "System Architecture",
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16 sm:py-24">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white px-8 py-16 dark:border-zinc-800 dark:bg-zinc-900 sm:px-16 sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-100/60 blur-3xl dark:bg-indigo-500/20" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-violet-100/50 blur-3xl dark:bg-violet-500/15" />

        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Gbenga Akinbami · AI Engineer
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            I engineer AI systems that ship — from agent harnesses to production
            workflows.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
            I specialize in building with Claude Code, Cursor, harness
            engineering, and loop engineering — designing reliable AI development
            pipelines that turn complex problems into repeatable, high-quality
            output. Explore my projects below, each with a live demo you can try
            in the browser.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              View Projects
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
            <a
              href="mailto:akinbami.gbenga@gmail.com"
              className="inline-flex items-center rounded-xl border border-zinc-200 bg-white px-6 py-3 text-sm font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
            >
              Get in Touch
            </a>
          </div>
        </div>
      </section>

      <section className="mt-16 grid gap-8 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            What I Do Now
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            As an AI engineer, I design and operate agentic development
            systems — harnesses that give AI the right context, tools, and
            feedback loops to produce production-grade work. I work deeply with
            Claude Code and Cursor, applying loop engineering to iterate fast
            without sacrificing reliability.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {currentFocus.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Background
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            Before AI engineering, I worked as a backend developer focused on
            driving business success through AI — integrating intelligent
            systems into real operational workflows. That foundation in APIs,
            data pipelines, and production systems shapes how I build AI
            solutions today: grounded, scalable, and tied to measurable outcomes.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {backendExpertise.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          How I Approach AI Engineering
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Harness Engineering
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Structuring the environment, tools, and constraints so AI agents
              operate with clarity and produce consistent results.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Loop Engineering
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Building tight feedback cycles — plan, execute, verify, refine —
              that compound quality over speed.
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Business Integration
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              Embedding AI into the workflows teams already use, so adoption
              drives real operational impact — not just demos.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

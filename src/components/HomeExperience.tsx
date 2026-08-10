"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";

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

const approaches = [
  {
    title: "Harness Engineering",
    body: "Structuring the environment, tools, and constraints so AI agents operate with clarity and produce consistent results.",
  },
  {
    title: "Loop Engineering",
    body: "Building tight feedback cycles — plan, execute, verify, refine — that compound quality over speed.",
  },
  {
    title: "Business Integration",
    body: "Embedding AI into the workflows teams already use, so adoption drives real operational impact — not just demos.",
  },
];

const stages = [
  { id: "build", label: "Build" },
  { id: "craft", label: "Craft" },
  { id: "ship", label: "Ship" },
] as const;

function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function HomeExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeStage, setActiveStage] = useState(0);

  const onScroll = useEffectEvent(() => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const total = root.offsetHeight - window.innerHeight;
    const scrolled = clamp(-rect.top / Math.max(total, 1));
    setProgress(scrolled);

    if (scrolled < 0.28) setActiveStage(0);
    else if (scrolled < 0.62) setActiveStage(1);
    else setActiveStage(2);
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = () => setReducedMotion(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToStage = useCallback((index: number) => {
    const root = rootRef.current;
    if (!root) return;
    const total = root.offsetHeight - window.innerHeight;
    const targets = [0.05, 0.42, 0.78];
    window.scrollTo({
      top: total * targets[index],
      behavior: "smooth",
    });
  }, []);

  const bgScale = reducedMotion ? 1.04 : lerp(1.08, 1, progress);
  const bgY = reducedMotion ? 0 : lerp(0, -8, progress);
  const heroOpacity = clamp(1 - progress * 2.2);
  const focusProgress = clamp((progress - 0.14) * 3.5);
  const focusExit = clamp(1 - (progress - 0.58) * 4);
  const focusShown = focusProgress * focusExit;
  const approachProgress = clamp((progress - 0.48) * 3.2);
  const dreamOpacity = lerp(0, 1, clamp((progress - 0.22) * 1.5));
  const heroImageOpacity = 1 - dreamOpacity;

  return (
    <div ref={rootRef} className="relative">
      <div className="pointer-events-none sticky top-0 -z-10 h-svh overflow-hidden">
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: `translate3d(0, ${bgY}%, scale(${bgScale}))`,
          }}
        >
          <Image
            src="/images/hero-color.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
            style={{ opacity: heroImageOpacity }}
          />
          <Image
            src="/images/scroll-dreamscape.png"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[center_30%]"
            style={{ opacity: dreamOpacity }}
          />
        </div>

        {/* Light readability wash — keeps imagery vivid */}
        <div
          className="absolute inset-0"
          style={{ background: "var(--overlay)" }}
          aria-hidden
        />

        <div className="absolute left-[10%] top-[20%] h-40 w-40 rounded-full bg-accent/20 blur-3xl animate-pulse-soft" />
        <div
          className="absolute right-[12%] top-[28%] h-48 w-48 rounded-full bg-accent/15 blur-3xl animate-float"
          style={{ animationDelay: "0.8s" }}
        />

        <div className="pointer-events-auto absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-[var(--panel)] px-2 py-1.5 backdrop-blur-md sm:flex">
          {stages.map((stage, index) => (
            <button
              key={stage.id}
              type="button"
              onClick={() => scrollToStage(index)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeStage === index
                  ? "bg-accent text-accent-fg"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="fixed right-4 top-1/2 z-40 hidden h-36 w-1 -translate-y-1/2 overflow-hidden rounded-full bg-border sm:block"
        aria-hidden
      >
        <div
          className="w-full rounded-full bg-accent transition-[height] duration-150"
          style={{ height: `${progress * 100}%` }}
        />
      </div>

      <section className="relative -mt-[100svh] min-h-[100svh] px-6 pb-24 pt-24">
        <div
          className="mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-end"
          style={{
            opacity: heroOpacity,
            transform: reducedMotion
              ? undefined
              : `translateY(${lerp(0, -36, 1 - heroOpacity)}px)`,
          }}
        >
          <div className="max-w-2xl rounded-[1.5rem] border border-border bg-[var(--panel)] p-7 backdrop-blur-md sm:p-9">
            <p className="animate-rise font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              Gbenga Akinbami
            </p>
            <p className="animate-rise delay-1 mt-3 text-sm font-semibold text-accent">
              AI Engineer · systems that ship
            </p>
            <h1 className="animate-rise delay-2 mt-6 font-display text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-2xl">
              An imaginative lab for agents, harnesses, and production AI
              workflows.
            </h1>
            <p className="animate-rise delay-3 mt-4 text-base leading-relaxed text-muted">
              Scroll to explore how I build with Claude Code, Cursor, and loop
              engineering — interactive systems thinking for real products.
            </p>
            <div className="animate-rise delay-4 mt-8 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-fg transition hover:bg-accent-hover"
              >
                Explore projects
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.2}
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
                className="inline-flex items-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
              >
                Say hello
              </a>
            </div>
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-foreground/70">
            Scroll to continue
          </p>
        </div>
      </section>

      <section className="relative min-h-[90svh] px-6 py-24">
        <div
          className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2 lg:items-stretch"
          style={{
            opacity: reducedMotion
              ? 1
              : focusShown < 0.15
                ? focusShown / 0.15
                : 1,
            transform: reducedMotion
              ? undefined
              : `translateY(${lerp(28, 0, Math.min(focusShown * 1.4, 1))}px)`,
          }}
        >
          <div className="rounded-[1.5rem] border border-border bg-[var(--panel)] p-8 backdrop-blur-md sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              What I do now
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Agentic systems with craft and feedback loops
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              I design harnesses that give AI the right context, tools, and
              loops to produce production-grade work — fast iteration without
              chaos.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {currentFocus.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-border bg-[var(--panel)] p-8 backdrop-blur-md sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Background
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Backend roots, business outcomes
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              APIs, pipelines, and operational systems — the foundation under
              every AI demo that actually ships.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {backendExpertise.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[95svh] px-6 pb-28 pt-10">
        <div
          className="mx-auto max-w-6xl"
          style={{
            opacity: reducedMotion
              ? 1
              : approachProgress < 0.15
                ? approachProgress / 0.15
                : 1,
            transform: reducedMotion
              ? undefined
              : `translateY(${lerp(28, 0, Math.min(approachProgress * 1.4, 1))}px)`,
          }}
        >
          <div className="rounded-[1.5rem] border border-border bg-[var(--panel)] p-8 backdrop-blur-md sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Approach
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Three moves that keep AI engineering clear — and reliable
            </h2>

            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {approaches.map((item, index) => (
                <article key={item.title} className="border-t border-border pt-5">
                  <p className="font-mono text-xs font-semibold text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-[1.5rem] border border-border bg-accent p-8 text-accent-fg sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to see it in motion?
              </p>
              <p className="mt-2 max-w-lg text-sm text-accent-fg/85">
                Jump into live demos — Slack agents, webhooks, and motion labs
                you can try in the browser.
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:opacity-90"
            >
              Open projects
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

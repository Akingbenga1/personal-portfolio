import DemoCanvas from "@/components/DemoCanvas";
import PageBackdrop from "@/components/PageBackdrop";
import Reveal from "@/components/Reveal";
import { getAllProjectSlugs, getProjectBySlug } from "@/data/projects";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) notFound();

  return (
    <div className="relative isolate min-h-[calc(100dvh-8rem)]">
      <PageBackdrop tone="strong" />

      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-[var(--panel)] px-4 py-2 text-sm font-medium text-muted backdrop-blur-md transition hover:text-accent"
        >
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
              d="M7 16l-4-4m0 0l4-4m-4 4h18"
            />
          </svg>
          Back to Projects
        </Link>

        <header className="mt-8 rounded-[1.5rem] border border-border bg-[var(--panel)] p-7 backdrop-blur-md sm:p-9">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-accent-soft px-3 py-1 font-mono text-xs font-semibold text-accent">
              {project.year}
            </span>
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="animate-rise mt-5 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {project.title}
          </h1>
          <p className="animate-rise delay-1 mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            {project.summary}
          </p>
          <a
            href="#live-playground"
            className="animate-rise delay-2 mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-fg transition hover:bg-accent-hover"
          >
            Interact with this project
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          </a>
        </header>

        <Reveal className="mt-8">
          <div
            id="live-playground"
            className="scroll-mt-24 rounded-[1.5rem] border border-border bg-[var(--panel)] p-6 backdrop-blur-md sm:p-8"
          >
            <DemoCanvas demoId={project.demoId} title={project.title} />
          </div>
        </Reveal>
      </div>
    </div>
  );
}

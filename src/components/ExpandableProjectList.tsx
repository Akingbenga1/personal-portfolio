"use client";

import type { Project } from "@/types/project";
import Link from "next/link";
import { useState } from "react";

type ExpandableProjectListProps = {
  projects: Project[];
};

export default function ExpandableProjectList({
  projects,
}: ExpandableProjectListProps) {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);

  const toggle = (slug: string) => {
    setExpandedSlug((current) => (current === slug ? null : slug));
  };

  return (
    <div className="space-y-3">
      {projects.map((project, index) => {
        const isExpanded = expandedSlug === project.slug;

        return (
          <article
            key={project.slug}
            className="overflow-hidden rounded-[1.25rem] border border-border bg-[var(--panel)] backdrop-blur-md transition hover:border-accent/40"
          >
            <button
              type="button"
              onClick={() => toggle(project.slug)}
              className="flex w-full items-start gap-4 px-5 py-5 text-left sm:gap-5 sm:px-6"
              aria-expanded={isExpanded}
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft font-mono text-sm font-semibold text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
                    {project.title}
                  </h2>
                  <span className="text-xs font-medium text-muted">
                    {project.year}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
              </div>
              <svg
                className={`mt-2 h-5 w-5 shrink-0 text-muted transition-transform duration-300 ${
                  isExpanded ? "rotate-180 text-accent" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            <div
              className={`grid transition-all duration-300 ease-out ${
                isExpanded
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-border px-5 pb-6 pt-4 sm:px-6 sm:pl-[4.25rem]">
                  <p className="max-w-3xl text-sm leading-relaxed text-muted">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-fg transition hover:bg-accent-hover"
                  >
                    View project & demo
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
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

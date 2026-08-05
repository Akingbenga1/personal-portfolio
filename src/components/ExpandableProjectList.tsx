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
            className="overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700"
          >
            <button
              type="button"
              onClick={() => toggle(project.slug)}
              className="flex w-full items-start gap-4 px-6 py-5 text-left"
              aria-expanded={isExpanded}
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 font-mono text-sm font-semibold text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    {project.title}
                  </h2>
                  <span className="text-xs text-zinc-400">{project.year}</span>
                </div>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  {project.summary}
                </p>
              </div>
              <svg
                className={`mt-1 h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                  isExpanded ? "rotate-180" : ""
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
              className={`grid transition-all duration-300 ease-in-out ${
                isExpanded
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="border-t border-zinc-100 px-6 pb-5 pt-4 dark:border-zinc-800">
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {project.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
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

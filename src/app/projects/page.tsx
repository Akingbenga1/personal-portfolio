import ExpandableProjectList from "@/components/ExpandableProjectList";
import { projects } from "@/data/projects";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description: "Browse past projects with expandable details and live demos.",
};

export default function ProjectsPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
      <div className="mb-12">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Work
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
          Projects
        </h1>
        <p className="mt-4 max-w-2xl text-zinc-600 dark:text-zinc-300">
          A collection of AI engineering and development work — from agent
          harnesses to interactive tools. Click any project to expand its
          summary, then open the full page to explore the description and try
          the live demo.
        </p>
      </div>

      <ExpandableProjectList projects={projects} />
    </div>
  );
}

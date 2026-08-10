import ExpandableProjectList from "@/components/ExpandableProjectList";
import PageBackdrop from "@/components/PageBackdrop";
import Reveal from "@/components/Reveal";
import { projects } from "@/data/projects";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description: "Browse past projects with expandable details and live demos.",
};

export default function ProjectsPage() {
  return (
    <div className="relative isolate min-h-[calc(100dvh-8rem)]">
      <PageBackdrop tone="soft" />

      <section className="mx-auto max-w-6xl px-6 pb-8 pt-16 sm:pt-20">
        <div className="max-w-2xl rounded-[1.5rem] border border-border bg-[var(--panel)] p-7 backdrop-blur-md sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Work
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Projects
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Interactive AI engineering work — expand any project, then open the
            full page to try the live demo.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6 pb-16 sm:pb-20">
        <Reveal>
          <ExpandableProjectList projects={projects} />
        </Reveal>
      </div>
    </div>
  );
}

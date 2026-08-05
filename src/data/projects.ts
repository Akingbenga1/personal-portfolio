import type { Project } from "@/types/project";

/**
 * Add or edit projects here. Each entry appears on /projects
 * and gets its own page at /projects/[slug].
 */
export const projects: Project[] = [
  {
    slug: "color-studio",
    title: "Color Studio",
    summary: "Interactive palette generator with live preview and export.",
    description:
      "A creative tool for exploring color harmonies. Pick a base hue, adjust saturation and lightness, and instantly see complementary, analogous, and triadic palettes rendered on sample UI components.",
    tags: ["React", "CSS", "Design Tools"],
    year: "2025",
    demoId: "color-studio",
    highlights: [
      "Real-time palette generation from a single base color",
      "Live preview on buttons, cards, and typography",
      "Copy-ready hex values for every swatch",
    ],
  },
  {
    slug: "webhook-bridge",
    title: "Webhook Bridge",
    summary: "Send live POST requests to your n8n webhook from a browser form.",
    description:
      "A workflow integration demo powered by a Next.js API route. Visitors paste their n8n webhook URL, configure an event payload, and trigger a real POST request server-side — bridging the portfolio UI to live automation workflows without exposing CORS issues from the browser.",
    tags: ["Next.js API", "n8n", "Webhooks", "Workflow Automation"],
    year: "2025",
    demoId: "webhook-bridge",
    highlights: [
      "Browser form captures webhook URL and custom event payload",
      "Next.js API route proxies POST requests to n8n endpoints",
      "Returns status code and response body for instant verification",
    ],
  },
  {
    slug: "motion-lab",
    title: "Motion Lab",
    summary: "CSS animation playground with adjustable parameters.",
    description:
      "An experimentation canvas for micro-interactions. Tweak duration, easing, and delay on animated elements to understand how motion shapes user experience — no code required from the viewer.",
    tags: ["CSS Animations", "Interaction Design"],
    year: "2024",
    demoId: "motion-lab",
    highlights: [
      "Slider controls for duration, delay, and easing",
      "Multiple preset animation types",
      "Instant visual feedback on every change",
    ],
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getAllProjectSlugs(): string[] {
  return projects.map((p) => p.slug);
}

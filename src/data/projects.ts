import type { Project } from "@/types/project";

/**
 * Add or edit projects here. Each entry appears on /projects
 * and gets its own page at /projects/[slug].
 */
export const projects: Project[] = [
  {
    slug: "slack-channel-bot",
    title: "Slack Channel Bot AI Agent Automation with ClickUp Integration",
    summary:
      "Live playground that posts to Slack as a user, @mentions @DTC Ops Agent, and polls the thread for the agent's reply.",
    description:
      "A portfolio showcase of an already-running Railway Slack bot (@DTC Ops Agent) with ClickUp-backed workflows. From this page you type a prompt; the Next.js server posts it into a Slack channel as a known user mentioning the bot, then polls the thread until the real agent reply appears — matching the live Socket Mode → Celery worker → Slack path without exposing tokens to the browser.",
    tags: ["Slack", "AI Agents", "ClickUp", "Railway", "Next.js API"],
    year: "2025",
    demoId: "slack-channel-bot",
    highlights: [
      "Server-side chat.postMessage with a Slack user token (xoxp)",
      "@DTC Ops Agent mentioned via bot member ID; thread polled for the final reply",
      "IP rate limit: 20 asks per 20 minutes with remaining quota shown in the UI",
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

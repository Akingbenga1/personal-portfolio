import MotionLabDemo from "@/components/demos/MotionLabDemo";
import SlackPlaygroundDemo from "@/components/demos/SlackPlaygroundDemo";
import WebhookBridgeDemo from "@/components/demos/WebhookBridgeDemo";
import { hasDemo } from "@/components/demos/registry";

type DemoCanvasProps = {
  demoId: string;
  title: string;
};

function DemoContent({ demoId }: { demoId: string }) {
  switch (demoId) {
    case "slack-channel-bot":
      return <SlackPlaygroundDemo />;
    case "webhook-bridge":
      return <WebhookBridgeDemo />;
    case "motion-lab":
      return <MotionLabDemo />;
    default:
      return null;
  }
}

export default function DemoCanvas({ demoId, title }: DemoCanvasProps) {
  if (!hasDemo(demoId)) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <div>
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
            Demo coming soon
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Register a component for &ldquo;{demoId}&rdquo; in the demo registry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section aria-label={`${title} interactive demo`}>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-500 dark:text-indigo-400">
            Live Playground
          </p>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Try it yourself
          </h2>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
          Interactive
        </span>
      </div>

      <div className="demo-canvas overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-inner shadow-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-zinc-950">
        <div className="flex items-center gap-2 border-b border-zinc-100 bg-zinc-50 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-3 font-mono text-xs text-zinc-400">
            demo / {demoId}
          </span>
        </div>
        <DemoContent demoId={demoId} />
      </div>
    </section>
  );
}

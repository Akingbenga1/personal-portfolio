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
      <div className="flex min-h-[420px] items-center justify-center border border-dashed border-border bg-surface p-8 text-center">
        <div>
          <p className="text-sm font-medium text-muted">Demo coming soon</p>
          <p className="mt-1 text-xs text-muted">
            Register a component for &ldquo;{demoId}&rdquo; in the demo registry.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section aria-label={`${title} interactive demo`}>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Live Playground
          </p>
          <h2 className="mt-2 text-base font-medium text-muted sm:text-lg">
            Try it yourself
          </h2>
        </div>
        <span className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted">
          Interactive
        </span>
      </div>

      <div className="demo-canvas overflow-hidden rounded-[1.25rem] border border-border bg-surface-elevated">
        <div className="flex items-center gap-2 border-b border-border bg-surface px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-border" />
          <span className="h-2.5 w-2.5 rounded-full bg-accent/50" />
          <span className="ml-3 font-mono text-xs text-muted">
            demo / {demoId}
          </span>
        </div>
        <DemoContent demoId={demoId} />
      </div>
    </section>
  );
}

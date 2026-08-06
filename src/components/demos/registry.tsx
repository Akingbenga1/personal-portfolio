import type { ComponentType } from "react";
import MotionLabDemo from "./MotionLabDemo";
import SlackPlaygroundDemo from "./SlackPlaygroundDemo";
import WebhookBridgeDemo from "./WebhookBridgeDemo";

const demoRegistry: Record<string, ComponentType> = {
  "slack-channel-bot": SlackPlaygroundDemo,
  "webhook-bridge": WebhookBridgeDemo,
  "motion-lab": MotionLabDemo,
};

export function getDemoComponent(demoId: string): ComponentType | null {
  return demoRegistry[demoId] ?? null;
}

export function hasDemo(demoId: string): boolean {
  return demoId in demoRegistry;
}

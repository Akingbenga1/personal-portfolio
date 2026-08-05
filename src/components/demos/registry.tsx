import type { ComponentType } from "react";
import ColorStudioDemo from "./ColorStudioDemo";
import MotionLabDemo from "./MotionLabDemo";
import WebhookBridgeDemo from "./WebhookBridgeDemo";

const demoRegistry: Record<string, ComponentType> = {
  "color-studio": ColorStudioDemo,
  "webhook-bridge": WebhookBridgeDemo,
  "motion-lab": MotionLabDemo,
};

export function getDemoComponent(demoId: string): ComponentType | null {
  return demoRegistry[demoId] ?? null;
}

export function hasDemo(demoId: string): boolean {
  return demoId in demoRegistry;
}

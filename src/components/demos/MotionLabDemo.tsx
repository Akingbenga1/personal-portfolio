"use client";

import { useState } from "react";

const EASINGS = [
  { label: "Ease", value: "ease" },
  { label: "Ease In", value: "ease-in" },
  { label: "Ease Out", value: "ease-out" },
  { label: "Ease In Out", value: "ease-in-out" },
  { label: "Linear", value: "linear" },
  { label: "Spring", value: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
];

const ANIMATIONS = [
  { label: "Bounce", keyframes: "motion-bounce" },
  { label: "Pulse", keyframes: "motion-pulse" },
  { label: "Spin", keyframes: "motion-spin" },
  { label: "Slide", keyframes: "motion-slide" },
];

export default function MotionLabDemo() {
  const [duration, setDuration] = useState(1.2);
  const [delay, setDelay] = useState(0);
  const [easing, setEasing] = useState("ease-in-out");
  const [animation, setAnimation] = useState("motion-bounce");
  const [playing, setPlaying] = useState(true);

  const replay = () => {
    setPlaying(false);
    requestAnimationFrame(() => setPlaying(true));
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col gap-6 p-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">
            Duration — {duration.toFixed(1)}s
          </span>
          <input
            type="range"
            min={0.2}
            max={3}
            step={0.1}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="accent-violet-500"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">
            Delay — {delay.toFixed(1)}s
          </span>
          <input
            type="range"
            min={0}
            max={2}
            step={0.1}
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
            className="accent-violet-500"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">Easing</span>
          <select
            value={easing}
            onChange={(e) => setEasing(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
          >
            {EASINGS.map((e) => (
              <option key={e.value} value={e.value}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">Animation</span>
          <select
            value={animation}
            onChange={(e) => setAnimation(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
          >
            {ANIMATIONS.map((a) => (
              <option key={a.keyframes} value={a.keyframes}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-zinc-200 bg-gradient-to-br from-violet-50 to-indigo-50">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.08),transparent_50%)]" />

        {playing && (
          <div
            key={`${animation}-${duration}-${delay}-${easing}`}
            className={`motion-element ${animation}`}
            style={{
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              animationTimingFunction: easing,
            }}
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-3xl shadow-lg shadow-violet-200">
              ✦
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={replay}
        className="self-center rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-violet-500"
      >
        Replay Animation
      </button>
    </div>
  );
}

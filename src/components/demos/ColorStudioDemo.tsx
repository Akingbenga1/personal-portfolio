"use client";

import { useMemo, useState } from "react";

function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l / 100 - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function generatePalette(hue: number, saturation: number, lightness: number) {
  const offsets = [0, 30, 60, 180, 210, 240];
  const names = ["Base", "Warm", "Accent", "Complement", "Split", "Triad"];
  return offsets.map((offset, i) => {
    const h = (hue + offset) % 360;
    const hex = hslToHex(h, saturation, lightness);
    return { name: names[i], hex, h, s: saturation, l: lightness };
  });
}

export default function ColorStudioDemo() {
  const [hue, setHue] = useState(220);
  const [saturation, setSaturation] = useState(72);
  const [lightness, setLightness] = useState(52);
  const [copied, setCopied] = useState<string | null>(null);

  const palette = useMemo(
    () => generatePalette(hue, saturation, lightness),
    [hue, saturation, lightness],
  );

  const base = palette[0];

  const copyHex = async (hex: string) => {
    await navigator.clipboard.writeText(hex);
    setCopied(hex);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col gap-6 p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">Hue — {hue}°</span>
          <input
            type="range"
            min={0}
            max={360}
            value={hue}
            onChange={(e) => setHue(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">
            Saturation — {saturation}%
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={saturation}
            onChange={(e) => setSaturation(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-600">
            Lightness — {lightness}%
          </span>
          <input
            type="range"
            min={20}
            max={80}
            value={lightness}
            onChange={(e) => setLightness(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {palette.map((swatch) => (
          <button
            key={swatch.name}
            type="button"
            onClick={() => copyHex(swatch.hex)}
            className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 transition hover:scale-105 hover:shadow-md"
          >
            <div
              className="h-20 w-full"
              style={{ backgroundColor: swatch.hex }}
            />
            <div className="bg-white px-2 py-2 text-left">
              <p className="text-xs font-medium text-zinc-800">{swatch.name}</p>
              <p className="font-mono text-[10px] text-zinc-500">{swatch.hex}</p>
            </div>
          </button>
        ))}
      </div>

      <div
        className="flex flex-1 flex-col justify-between rounded-2xl p-6 text-white transition-colors"
        style={{ backgroundColor: base.hex }}
      >
        <div>
          <p className="text-sm font-medium opacity-80">Live Preview</p>
          <h3 className="mt-1 text-2xl font-semibold">Sample Dashboard</h3>
          <p className="mt-2 max-w-md text-sm opacity-90">
            See how your palette feels on real UI elements before committing to
            a design system.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-lg bg-white/20 px-4 py-2 text-sm font-medium backdrop-blur hover:bg-white/30"
          >
            Secondary
          </button>
          <button
            type="button"
            className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-zinc-900"
          >
            Primary Action
          </button>
        </div>
      </div>

      {copied && (
        <p className="text-center text-sm text-indigo-600">
          Copied {copied} to clipboard
        </p>
      )}
    </div>
  );
}

"use client";

import CallLogTable from "@/components/demos/CallLogTable";
import SupabaseTable from "@/components/demos/SupabaseTable";
import { sanitizeCallbackUrl } from "@/lib/webhook";
import { useState } from "react";

type WebhookResult = {
  success: boolean;
  status?: number;
  statusText?: string;
  targetUrl?: string;
  timeoutMs?: number;
  timedOut?: boolean;
  reason?: string;
  sentPayload: {
    project_id: string;
    note_id: string;
    callback_url: string;
  };
  responseBody?: unknown;
};

type WebhookError = {
  error: string;
  reason?: string;
  timedOut?: boolean;
  targetUrl?: string;
  timeoutMs?: number;
  sentPayload?: WebhookResult["sentPayload"];
};

const EVENT_PRESETS = [
  { value: "create-new-note", label: "Create new Note" },
  { value: "update-project-progress", label: "Update project progress" },
];

const DEFAULT_CALLBACK_URL =
  "https://n8n-production-8d65.up.railway.app/webhook-test/albi-events";

export default function WebhookBridgeDemo() {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [event, setEvent] = useState(EVENT_PRESETS[0].value);
  const [message, setMessage] = useState(
    "Hello from the portfolio demo — testing my n8n webhook integration.",
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WebhookResult | null>(null);
  const [error, setError] = useState<WebhookError | null>(null);
  const [tableRefreshKey, setTableRefreshKey] = useState(0);

  const handleTriggerClick = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const typedUrl = webhookUrl.trim();
    let callbackUrl = DEFAULT_CALLBACK_URL;

    if (typedUrl) {
      const sanitized = sanitizeCallbackUrl(typedUrl);
      if (!sanitized) {
        setError({
          error: "Invalid Webhook URL.",
          reason:
            "Only public http(s) URLs are allowed. Malicious schemes, HTML, localhost, and private IPs are blocked.",
        });
        setLoading(false);
        return;
      }
      callbackUrl = sanitized;
    }

    try {
      const response = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: "proj-001",
          note_id: "note-001",
          callback_url: callbackUrl,
        }),
      });

      const data = (await response.json()) as WebhookResult | WebhookError;

      if (!response.ok || ("error" in data && data.error)) {
        setError({
          error: "error" in data ? data.error : "Request failed.",
          reason: "reason" in data ? data.reason : undefined,
          timedOut: "timedOut" in data ? data.timedOut : response.status === 504,
          targetUrl: "targetUrl" in data ? data.targetUrl : undefined,
          timeoutMs: "timeoutMs" in data ? data.timeoutMs : undefined,
          sentPayload: "sentPayload" in data ? data.sentPayload : undefined,
        });
        return;
      }

      setResult(data as WebhookResult);
      setTableRefreshKey((key) => key + 1);
    } catch (err) {
      setError({
        error: "Could not reach the Next.js API route.",
        reason:
          err instanceof Error
            ? err.message
            : "Network failure between the browser and /api/webhook.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full min-h-[420px] flex-col gap-6 p-6">
      <section>
        <h3 className="mb-4 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Trigger Albi Project webhook event
        </h3>
        <button
          type="button"
          onClick={handleTriggerClick}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              aria-hidden
            />
          )}
          {loading ? "Sending…" : "Trigger"}
        </button>

        {loading && (
          <div
            className="mt-4 flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200"
            role="status"
            aria-live="polite"
          >
            <span
              className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600"
              aria-hidden
            />
            <div>
              <p className="font-medium">Request in progress…</p>
              <p className="text-xs text-indigo-600 dark:text-indigo-300">
                Waiting for the simulate endpoint (up to 20 seconds).
              </p>
            </div>
          </div>
        )}
      </section>

      <hr className="border-zinc-200 dark:border-zinc-700" />

      <div className="grid gap-4">
        <label className="flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Use your webhook URL
          </span>
          <input
            type="url"
            value={webhookUrl}
            onChange={(e) =>
              setWebhookUrl(
                e.target.value
                  .replace(/[\u0000-\u001F\u007F]/g, "")
                  .replace(/[<>"'`]/g, ""),
              )
            }
            placeholder="https://your-n8n.app/webhook/abc123..."
            maxLength={2048}
            autoComplete="off"
            spellCheck={false}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-3 font-mono text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-indigo-500/20"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Event Type
            </span>
            <select
              value={event}
              onChange={(e) => setEvent(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-indigo-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {EVENT_PRESETS.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Message
            </span>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-indigo-500/20"
            />
          </label>
        </div>
      </div>

      {(error || result) && (
        <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-950">
          {error && (
            <div className="space-y-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
              <p className="font-semibold">
                {error.timedOut ? "Timed out" : "Error"}: {error.error}
              </p>
              {error.reason && (
                <p className="text-red-700">
                  <span className="font-medium">Why: </span>
                  {error.reason}
                </p>
              )}
              {error.targetUrl && (
                <p className="font-mono text-xs text-red-600">
                  Target: {error.targetUrl}
                  {error.timeoutMs ? ` · limit ${error.timeoutMs / 1000}s` : ""}
                </p>
              )}
              {error.sentPayload && (
                <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-3 text-xs leading-relaxed text-amber-200">
                  {JSON.stringify(error.sentPayload, null, 2)}
                </pre>
              )}
            </div>
          )}

          {result && (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                    result.success
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {result.status} {result.statusText}
                </span>
                {result.targetUrl && (
                  <span className="truncate text-xs text-zinc-500">
                    → {result.targetUrl}
                  </span>
                )}
              </div>
              <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-4 text-xs leading-relaxed text-emerald-300">
                {JSON.stringify(result.sentPayload, null, 2)}
              </pre>
              {result.responseBody !== null &&
                result.responseBody !== undefined &&
                result.responseBody !== "" && (
                  <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-4 text-xs leading-relaxed text-sky-300">
                    {typeof result.responseBody === "string"
                      ? result.responseBody
                      : JSON.stringify(result.responseBody, null, 2)}
                  </pre>
                )}
            </>
          )}
        </div>
      )}

      <SupabaseTable refreshKey={tableRefreshKey} />
      <CallLogTable refreshKey={tableRefreshKey} />
    </div>
  );
}

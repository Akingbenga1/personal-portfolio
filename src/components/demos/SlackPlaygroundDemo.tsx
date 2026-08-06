"use client";

import { useEffect, useId, useState } from "react";
import SlackReply from "@/components/demos/SlackReply";

const MAX_FILES = 2;
const MAX_FILE_BYTES = 1 * 1024 * 1024; // 1 MB

type RateLimitInfo = {
  limit: number;
  remaining: number;
  used: number;
  resetAt: number;
  retryAfterMs: number;
};

type AskSuccess = {
  channel: string;
  ts: string;
  messageTs?: string;
  continued?: boolean;
  pollIntervalMs: number;
  pollTimeoutMs: number;
  filesUploaded?: number;
  rateLimit: RateLimitInfo;
};

type AskError = {
  error: string;
  message?: string;
  slack_error?: string;
  rateLimit?: RateLimitInfo;
};

type ConversationMode = "new" | "continue";

type Status =
  | "idle"
  | "posting"
  | "pending"
  | "waiting"
  | "done"
  | "error"
  | "timeout"
  | "rate_limited";

function formatReset(resetAt: number): string {
  const ms = Math.max(0, resetAt - Date.now());
  const mins = Math.ceil(ms / 60_000);
  if (mins <= 1) return "about 1 minute";
  return `about ${mins} minutes`;
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageFile(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  // Some browsers leave type empty — fall back to extension.
  return /\.(avif|bmp|gif|heic|heif|jpe?g|png|svg|webp)$/i.test(file.name);
}

function FileThumb({ file }: { file: File }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isImageFile(file)) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  if (url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt={file.name}
        title={file.name}
        className="h-14 w-14 shrink-0 rounded-lg object-cover ring-1 ring-zinc-200 dark:ring-zinc-700"
      />
    );
  }

  const ext =
    file.name.includes(".") && file.name.split(".").pop()
      ? file.name.split(".").pop()!.slice(0, 4).toUpperCase()
      : "FILE";

  return (
    <div
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-zinc-200/80 text-[10px] font-semibold tracking-wide text-zinc-600 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700"
      aria-hidden
    >
      {ext}
    </div>
  );
}

export default function SlackPlaygroundDemo() {
  const fileInputId = useId();
  const [prompt, setPrompt] = useState(
    "draft 3 hooks for a winter jacket hero SKU",
  );
  const [files, setFiles] = useState<File[]>([]);
  const [conversationMode, setConversationMode] =
    useState<ConversationMode>("new");
  const [status, setStatus] = useState<Status>("idle");
  const [reply, setReply] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rateLimit, setRateLimit] = useState<RateLimitInfo | null>(null);
  const [threadMeta, setThreadMeta] = useState<{
    channel: string;
    ts: string;
  } | null>(null);

  const busy =
    status === "posting" || status === "pending" || status === "waiting";
  const canContinue = Boolean(threadMeta);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming?.length) return;
    setFiles((prev) => {
      const next = [...prev];
      for (const file of Array.from(incoming)) {
        if (next.length >= MAX_FILES) break;
        if (file.size <= 0) continue;
        if (file.size > MAX_FILE_BYTES) {
          setError(
            `${file.name} is too large (max ${formatBytes(MAX_FILE_BYTES)}).`,
          );
          continue;
        }
        const dup = next.some(
          (f) =>
            f.name === file.name &&
            f.size === file.size &&
            f.lastModified === file.lastModified,
        );
        if (!dup) next.push(file);
      }
      return next;
    });
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const startNewConversation = () => {
    setConversationMode("new");
    setThreadMeta(null);
    setReply(null);
    setError(null);
    setStatus("idle");
  };

  const handleAsk = async () => {
    const text = prompt.trim();
    if (!text || busy) return;

    const continuing = conversationMode === "continue" && threadMeta;
    if (conversationMode === "continue" && !threadMeta) {
      setError("No active thread yet. Start a new conversation first.");
      setConversationMode("new");
      return;
    }

    setStatus("posting");
    setError(null);
    setReply(null);
    // Keep threadMeta when continuing; clear only for a brand-new root ask
    // (it will be replaced by the response ts below).

    try {
      const form = new FormData();
      form.set("prompt", text);
      if (continuing && threadMeta) {
        form.set("threadTs", threadMeta.ts);
      }
      for (const file of files) {
        form.append("files", file, file.name);
      }

      const askRes = await fetch("/api/playground/slack/ask", {
        method: "POST",
        body: form,
      });
      const ask = (await askRes.json()) as AskSuccess | AskError;

      if (ask.rateLimit) setRateLimit(ask.rateLimit);

      if (!askRes.ok) {
        if (
          askRes.status === 429 ||
          ("error" in ask && ask.error === "rate_limited")
        ) {
          setStatus("rate_limited");
          setError(
            ("message" in ask && ask.message) ||
              "Rate limit exceeded. Try again after the window resets.",
          );
          return;
        }
        setStatus("error");
        setError(
          ("message" in ask && ask.message) ||
            ("slack_error" in ask && ask.slack_error) ||
            ("error" in ask && ask.error) ||
            "ask_failed",
        );
        return;
      }

      const success = ask as AskSuccess;
      setThreadMeta({ channel: success.channel, ts: success.ts });
      setStatus("pending");

      const pollEvery = success.pollIntervalMs || 2000;
      const timeoutMs = success.pollTimeoutMs || 120_000;
      const started = Date.now();
      const afterTs = success.messageTs || success.ts;

      while (Date.now() - started < timeoutMs) {
        await new Promise((r) => setTimeout(r, pollEvery));
        const q = new URLSearchParams({
          channel: success.channel,
          ts: success.ts,
          after: afterTs,
        });
        const pollRes = await fetch(`/api/playground/slack/thread?${q}`);
        const poll = await pollRes.json();

        if (poll.status === "waiting") {
          setStatus("waiting");
          continue;
        }
        if (poll.status === "pending") {
          setStatus("pending");
          continue;
        }
        if (poll.status === "done" && poll.reply) {
          setReply(poll.reply as string);
          setStatus("done");
          return;
        }
        if (poll.status === "error") {
          setStatus("error");
          setError(poll.slack_error || "poll_error");
          return;
        }
      }

      setStatus("timeout");
      setError(
        "Timed out waiting for @DTC Ops Agent. Check Railway worker logs.",
      );
    } catch (err) {
      setStatus("error");
      setError(
        err instanceof Error
          ? err.message
          : "Network failure talking to the playground API.",
      );
    }
  };

  const askLimit = rateLimit?.limit ?? 20;
  const asksUsed = rateLimit?.used ?? 0;
  const asksRemaining = rateLimit?.remaining ?? askLimit;

  return (
    <div className="flex h-full min-h-[420px] flex-col gap-6 p-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          <p className="font-semibold">
            {status === "rate_limited"
              ? "Rate limited"
              : status === "timeout"
                ? "Timed out"
                : "Something went wrong"}
          </p>
          <p className="mt-1 break-words font-mono text-xs">{error}</p>
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200"
      >
        <p className="font-medium">
          {asksUsed} of {askLimit} asks used · {asksRemaining} remaining
        </p>
        <p className="mt-1 text-xs text-amber-700 dark:text-amber-300/80">
          {askLimit} asks per IP every 20 minutes.{" "}
          {rateLimit
            ? `Quota resets in ${formatReset(rateLimit.resetAt)}.`
            : "Quota updates after each ask."}
        </p>
      </div>

      {/* Section 1 — Prompt */}
      <section>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          1. Prompt
        </h3>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Your message is posted to Slack as a demo user, mentioning{" "}
          <span className="font-medium text-zinc-700 dark:text-zinc-200">
            @DTC Ops Agent
          </span>
          . Optional files (max {MAX_FILES}, {formatBytes(MAX_FILE_BYTES)} each)
          are sent in the same Slack message as the @mention.
        </p>
        <label className="mt-4 flex flex-col gap-2 text-sm">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            Message to the agent
          </span>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            maxLength={2000}
            disabled={busy}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:ring-indigo-500/20"
            placeholder="e.g. draft 3 hooks for a winter jacket hero SKU"
          />
        </label>

        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor={fileInputId}
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Attachments{" "}
              <span className="font-normal text-zinc-400">
                (optional, up to {MAX_FILES}, {formatBytes(MAX_FILE_BYTES)} each)
              </span>
            </label>
            <label
              htmlFor={fileInputId}
              className={`inline-flex cursor-pointer items-center rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-indigo-300 hover:text-indigo-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-indigo-500/50 dark:hover:text-indigo-300 ${
                busy || files.length >= MAX_FILES
                  ? "pointer-events-none opacity-50"
                  : ""
              }`}
            >
              Add files
            </label>
            <input
              id={fileInputId}
              type="file"
              multiple
              accept="image/*,.pdf,.txt,.doc,.docx,.png,.jpg,.jpeg,.webp,.gif"
              disabled={busy || files.length >= MAX_FILES}
              className="sr-only"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>

          {files.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <FileThumb file={file} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-zinc-800 dark:text-zinc-100">
                      {file.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatBytes(file.size)}
                      {file.type ? ` · ${file.type}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeFile(index)}
                    className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-800 disabled:opacity-50 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
              No files selected. Up to {MAX_FILES} files,{" "}
              {formatBytes(MAX_FILE_BYTES)} each (images recommended).
            </p>
          )}
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Conversation
          </legend>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <label
              className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                conversationMode === "new"
                  ? "border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-100"
                  : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
              } ${busy ? "pointer-events-none opacity-60" : ""}`}
            >
              <input
                type="radio"
                name="conversation-mode"
                value="new"
                checked={conversationMode === "new"}
                disabled={busy}
                onChange={() => setConversationMode("new")}
                className="mt-0.5 accent-indigo-600"
              />
              <span>
                <span className="font-medium">Start new conversation</span>
                <span className="mt-0.5 block text-xs opacity-80">
                  Posts a new top-level Slack message (new thread).
                </span>
              </span>
            </label>

            <label
              className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                !canContinue || busy
                  ? "cursor-not-allowed border-zinc-200 bg-zinc-50 opacity-60 dark:border-zinc-800 dark:bg-zinc-950"
                  : conversationMode === "continue"
                    ? "cursor-pointer border-indigo-300 bg-indigo-50 text-indigo-900 dark:border-indigo-500/40 dark:bg-indigo-500/10 dark:text-indigo-100"
                    : "cursor-pointer border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300"
              }`}
            >
              <input
                type="radio"
                name="conversation-mode"
                value="continue"
                checked={conversationMode === "continue"}
                disabled={busy || !canContinue}
                onChange={() => setConversationMode("continue")}
                className="mt-0.5 accent-indigo-600"
              />
              <span>
                <span className="font-medium">Continue current thread</span>
                <span className="mt-0.5 block text-xs opacity-80">
                  {canContinue
                    ? "Replies inside the last Slack thread from this session."
                    : "Available after your first successful ask."}
                </span>
              </span>
            </label>
          </div>
          {canContinue && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                Active thread {threadMeta?.ts}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={startNewConversation}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50 dark:text-indigo-400"
              >
                Clear thread
              </button>
            </div>
          )}
        </fieldset>

        <button
          type="button"
          onClick={handleAsk}
          disabled={busy || !prompt.trim()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy && (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              aria-hidden
            />
          )}
          {busy
            ? files.length
              ? "Uploading & posting…"
              : "Working…"
            : conversationMode === "continue" && canContinue
              ? files.length
                ? `Continue with ${files.length} file${files.length === 1 ? "" : "s"}`
                : "Continue in thread"
              : files.length
                ? `Ask with ${files.length} file${files.length === 1 ? "" : "s"}`
                : "Ask @DTC Ops Agent"}
        </button>
      </section>

      <hr className="border-zinc-200 dark:border-zinc-700" />

      {/* Section 2 — Status */}
      <section>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          2. Status
        </h3>
        <div
          className="mt-4 flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-200"
          role="status"
          aria-live="polite"
        >
          {busy && (
            <span
              className="mt-0.5 h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600"
              aria-hidden
            />
          )}
          <div>
            {status === "idle" && (
              <p>
                Ready. Choose new conversation or continue a thread, then
                submit.
              </p>
            )}
            {status === "posting" && (
              <p className="font-medium">
                {conversationMode === "continue" && canContinue
                  ? files.length
                    ? `Uploading ${files.length} file${files.length === 1 ? "" : "s"} into the current thread…`
                    : "Posting a follow-up into the current thread…"
                  : files.length
                    ? `Uploading ${files.length} file${files.length === 1 ? "" : "s"} and posting to Slack…`
                    : "Posting your message to Slack…"}
              </p>
            )}
            {status === "pending" && (
              <>
                <p className="font-medium">Waiting for @DTC Ops Agent…</p>
                <p className="text-xs text-indigo-600 dark:text-indigo-300">
                  {conversationMode === "continue"
                    ? "Polling this thread for a new bot reply."
                    : "Polling the thread for the first bot reply."}
                </p>
              </>
            )}
            {status === "waiting" && (
              <>
                <p className="font-medium">Agent acknowledged — Working on it…</p>
                <p className="text-xs text-indigo-600 dark:text-indigo-300">
                  Ignoring the interim ack and waiting for the final answer.
                </p>
              </>
            )}
            {status === "done" && (
              <p className="font-medium text-emerald-700 dark:text-emerald-300">
                Final reply received.
              </p>
            )}
            {status === "timeout" && (
              <p className="font-medium text-amber-800 dark:text-amber-200">
                Timed out waiting for a final reply.
              </p>
            )}
            {status === "rate_limited" && (
              <p className="font-medium text-amber-800 dark:text-amber-200">
                Rate limited — wait for the window to reset.
              </p>
            )}
            {status === "error" && (
              <p className="font-medium text-red-800 dark:text-red-200">
                Something went wrong.
              </p>
            )}
            {threadMeta && (
              <p className="mt-1 font-mono text-xs text-indigo-600/80 dark:text-indigo-300/80">
                thread {threadMeta.channel} · {threadMeta.ts}
              </p>
            )}
          </div>
        </div>
      </section>

      <hr className="border-zinc-200 dark:border-zinc-700" />

      {/* Section 3 — Reply */}
      <section className="flex min-h-[120px] flex-1 flex-col">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          3. Agent reply
        </h3>
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-zinc-200 bg-[#ffffff] p-5 dark:border-[#2c2d30] dark:bg-[#1a1d21]">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
              <p className="font-semibold">Error</p>
              <p className="mt-1 font-mono text-xs">{error}</p>
            </div>
          )}
          {!error && reply && <SlackReply text={reply} />}
          {!error && !reply && (
            <p className="text-sm text-zinc-400 dark:text-zinc-500">
              The agent&apos;s final Slack reply will appear here.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

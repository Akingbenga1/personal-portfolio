import { consumeRateLimit, getClientIp } from "@/lib/slack-rate-limit";
import {
  MAX_FILE_BYTES,
  MAX_FILES,
  shareFilesWithMention,
  stageSlackFile,
} from "@/lib/slack-upload";
import { NextRequest, NextResponse } from "next/server";

const SLACK_API = "https://slack.com/api";

function rateLimitPayload(rate: ReturnType<typeof consumeRateLimit>) {
  return {
    limit: rate.limit,
    remaining: rate.remaining,
    used: rate.used,
    resetAt: rate.resetAt,
    retryAfterMs: rate.retryAfterMs,
  };
}

function maxFileMbLabel(): string {
  return `${Math.round((MAX_FILE_BYTES / (1024 * 1024)) * 10) / 10} MB`;
}

async function parseAskRequest(req: NextRequest): Promise<{
  prompt: string;
  files: File[];
  threadTs: string | null;
}> {
  const contentType = req.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const prompt = String(form.get("prompt") || "").trim();
    const threadTsRaw = String(form.get("threadTs") || "").trim();
    const threadTs = threadTsRaw || null;
    const files: File[] = [];
    for (const value of form.getAll("files")) {
      if (
        typeof value === "object" &&
        value !== null &&
        "arrayBuffer" in value &&
        "name" in value &&
        "size" in value &&
        typeof (value as File).size === "number" &&
        (value as File).size > 0
      ) {
        files.push(value as File);
      }
    }
    return { prompt, files, threadTs };
  }

  let body: { prompt?: string; threadTs?: string } = {};
  try {
    body = await req.json();
  } catch {
    throw new Error("invalid_request");
  }
  return {
    prompt: body.prompt?.trim() || "",
    files: [],
    threadTs: body.threadTs?.trim() || null,
  };
}

export async function POST(req: NextRequest) {
  let prompt = "";
  let files: File[] = [];
  let threadTs: string | null = null;

  try {
    ({ prompt, files, threadTs } = await parseAskRequest(req));
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!prompt) {
    return NextResponse.json({ error: "prompt_required" }, { status: 400 });
  }

  if (files.length > MAX_FILES) {
    return NextResponse.json(
      {
        error: "too_many_files",
        message: `Maximum ${MAX_FILES} files per ask.`,
      },
      { status: 400 },
    );
  }

  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          error: "file_too_large",
          message: `${file.name} exceeds the ${maxFileMbLabel()} limit.`,
        },
        { status: 400 },
      );
    }
  }

  const token = process.env.SLACK_USER_TOKEN;
  const channel = process.env.SLACK_DEMO_CHANNEL_ID;
  const botUserId = process.env.SLACK_BOT_USER_ID;
  if (!token || !channel || !botUserId) {
    return NextResponse.json({ error: "slack_env_missing" }, { status: 500 });
  }

  const ip = getClientIp(req);
  const rate = consumeRateLimit(ip);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: `Rate limit exceeded. ${rate.limit} asks per 20 minutes.`,
        rateLimit: rateLimitPayload(rate),
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil(rate.retryAfterMs / 1000) || 1),
        },
      },
    );
  }

  const pollIntervalMs = Number(process.env.SLACK_POLL_INTERVAL_MS || 2000);
  const pollTimeoutMs = Number(process.env.SLACK_POLL_TIMEOUT_MS || 120000);
  const rateLimit = rateLimitPayload(rate);
  const continued = Boolean(threadTs);

  try {
    if (files.length > 0) {
      const staged = [];
      for (const file of files) {
        staged.push(await stageSlackFile(token, file));
      }

      const shared = await shareFilesWithMention({
        token,
        channelId: channel,
        botUserId,
        prompt,
        files: staged,
        threadTs: threadTs || undefined,
      });

      return NextResponse.json({
        channel: shared.channel,
        ts: shared.ts,
        messageTs: shared.messageTs,
        continued: shared.continued,
        pollIntervalMs,
        pollTimeoutMs,
        filesUploaded: shared.sharedFiles.length,
        attachments: shared.sharedFiles.map((f) => ({
          id: f.id,
          title: f.title,
          permalink: f.permalink,
          mimetype: f.mimetype,
        })),
        rateLimit,
      });
    }

    const text = `<@${botUserId}> ${prompt}`;
    const payload: Record<string, string> = { channel, text };
    if (threadTs) {
      payload.thread_ts = threadTs;
    }

    const res = await fetch(`${SLACK_API}/chat.postMessage`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!data.ok) {
      return NextResponse.json(
        {
          error: "slack_post_failed",
          slack_error: data.error,
          rateLimit,
        },
        { status: 502 },
      );
    }

    const messageTs = data.ts as string;
    // Poll the thread root: existing parent when continuing, else this message
    const pollTs = threadTs || messageTs;

    return NextResponse.json({
      channel: (data.channel as string) || channel,
      ts: pollTs,
      messageTs,
      continued,
      pollIntervalMs,
      pollTimeoutMs,
      filesUploaded: 0,
      rateLimit,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "upload_failed";
    const slackError = message.includes(":")
      ? message.split(":").slice(1).join(":")
      : message;

    return NextResponse.json(
      {
        error: "slack_upload_failed",
        slack_error: slackError,
        message: message.includes("missing_scope")
          ? "Slack token is missing files:write (and chat:write). Add User Token Scopes and reinstall the app."
          : undefined,
        rateLimit,
      },
      { status: 502 },
    );
  }
}

import { sanitizeCallbackUrl } from "@/lib/webhook";
import { NextResponse } from "next/server";

const SIMULATE_URL =
  "https://pretty-smile-production-bede.up.railway.app/v5/webhooks/simulate/field-note";

const DEFAULT_CALLBACK_URL =
  "https://n8n-production-8d65.up.railway.app/webhook-test/albi-events";

const REQUEST_TIMEOUT_MS = 20_000;

type TriggerRequestBody = {
  project_id?: string;
  note_id?: string;
  callback_url?: string;
};

function isTimeoutError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "AbortError" ||
    error.name === "TimeoutError" ||
    /aborted|timeout/i.test(error.message)
  );
}

export async function POST(request: Request) {
  let body: TriggerRequestBody = {};

  try {
    body = await request.json();
  } catch {
    // Empty body is fine — defaults match the curl command.
  }

  const rawCallback = body.callback_url?.trim() ?? "";
  let callbackUrl = DEFAULT_CALLBACK_URL;

  if (rawCallback) {
    const sanitized = sanitizeCallbackUrl(rawCallback);
    if (!sanitized) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid Webhook URL.",
          reason:
            "The Webhook URL failed sanitization. Use a public http(s) URL only — no javascript:, data:, localhost, private IPs, or HTML/script characters.",
        },
        { status: 400 },
      );
    }
    callbackUrl = sanitized;
  }

  const payload = {
    project_id: body.project_id?.trim() || "proj-001",
    note_id: body.note_id?.trim() || "note-001",
    callback_url: callbackUrl,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(SIMULATE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    let responseBody: unknown;

    if (contentType.includes("application/json")) {
      try {
        responseBody = await response.json();
      } catch {
        responseBody = await response.text();
      }
    } else {
      const text = await response.text();
      responseBody = text || null;
    }

    return NextResponse.json({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      targetUrl: SIMULATE_URL,
      timeoutMs: REQUEST_TIMEOUT_MS,
      sentPayload: payload,
      responseBody,
    });
  } catch (error) {
    if (isTimeoutError(error)) {
      // Still return a clear error body so the UI can show why it timed out.
      return NextResponse.json(
        {
          success: false,
          timedOut: true,
          error: `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s.`,
          reason:
            `The simulate endpoint (${SIMULATE_URL}) did not respond within ${REQUEST_TIMEOUT_MS / 1000} seconds. ` +
            "That usually means the remote server is slow, unreachable, cold-starting, or waiting on its own callback before answering.",
          targetUrl: SIMULATE_URL,
          timeoutMs: REQUEST_TIMEOUT_MS,
          sentPayload: payload,
        },
        { status: 504 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to reach simulate URL.";

    return NextResponse.json(
      {
        success: false,
        timedOut: false,
        error: message,
        reason:
          "The outbound POST failed before a normal response came back (network error, DNS, or connection refused).",
        targetUrl: SIMULATE_URL,
        timeoutMs: REQUEST_TIMEOUT_MS,
        sentPayload: payload,
      },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}

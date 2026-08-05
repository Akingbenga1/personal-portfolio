const BLOCKED_HOSTNAMES = new Set(["localhost", "0.0.0.0", "[::1]"]);
const MAX_CALLBACK_URL_LENGTH = 2_048;
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;
const HTML_LIKE = /[<>"'`]/g;

function isPrivateIpv4(hostname: string): boolean {
  const parts = hostname.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) {
    return false;
  }

  const [a, b] = parts;
  return (
    a === 10 ||
    a === 127 ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 169 && b === 254)
  );
}

/**
 * Strip control characters and characters commonly used in XSS / injection.
 */
function scrubRawInput(value: string): string {
  return value.replace(CONTROL_CHARS, "").replace(HTML_LIKE, "").trim();
}

export function isAllowedWebhookUrl(urlString: string): boolean {
  return sanitizeCallbackUrl(urlString) !== null;
}

/**
 * Sanitize a user-supplied callback / webhook URL.
 * Returns a safe absolute http(s) URL, or null if invalid/malicious.
 */
export function sanitizeCallbackUrl(raw: string | undefined | null): string | null {
  if (typeof raw !== "string") return null;

  const scrubbed = scrubRawInput(raw);
  if (!scrubbed) return null;

  if (scrubbed.length > MAX_CALLBACK_URL_LENGTH) return null;

  // Block non-http schemes even before URL parsing (javascript:, data:, etc.)
  if (/^(javascript|data|vbscript|file|blob):/i.test(scrubbed)) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(scrubbed);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }

  // Reject URLs with embedded credentials: https://user:pass@host
  if (url.username || url.password) {
    return null;
  }

  const hostname = url.hostname.toLowerCase();

  if (!hostname || BLOCKED_HOSTNAMES.has(hostname) || hostname.endsWith(".local")) {
    return null;
  }

  if (hostname === "127.0.0.1" || isPrivateIpv4(hostname)) {
    return null;
  }

  // Normalize to a clean absolute URL (drops fragments used for tricks).
  url.hash = "";
  return url.toString();
}

export type WebhookPayload = {
  source: "gbenga-portfolio";
  event: string;
  message: string;
  timestamp: string;
  metadata?: Record<string, string>;
};

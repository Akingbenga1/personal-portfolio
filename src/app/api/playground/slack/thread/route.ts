import { messageToReplyText } from "@/lib/slack-blocks";
import { NextRequest, NextResponse } from "next/server";

const SLACK_API = "https://slack.com/api";

type SlackMessage = {
  ts: string;
  text?: string;
  blocks?: unknown;
  bot_id?: string;
  user?: string;
  subtype?: string;
};

function isBotMessage(msg: SlackMessage): boolean {
  if (msg.subtype) return false;
  if (msg.bot_id) return true;
  const botUserId = process.env.SLACK_BOT_USER_ID;
  return Boolean(botUserId && msg.user === botUserId);
}

function isAck(text: string): boolean {
  const phrase = (process.env.SLACK_ACK_PHRASE || "Working on it").toLowerCase();
  // Ack is typically a short "Working on it..." — don't treat long replies
  // that merely mention the phrase as acks.
  if (text.trim().length > 80) return false;
  return text.toLowerCase().includes(phrase);
}

function messageBody(msg: SlackMessage): string {
  return messageToReplyText(msg);
}

export async function GET(req: NextRequest) {
  const channel = req.nextUrl.searchParams.get("channel");
  const ts = req.nextUrl.searchParams.get("ts");
  if (!channel || !ts) {
    return NextResponse.json(
      { error: "channel_and_ts_required" },
      { status: 400 },
    );
  }

  const token = process.env.SLACK_USER_TOKEN || process.env.SLACK_BOT_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "slack_env_missing" }, { status: 500 });
  }

  const url = new URL(`${SLACK_API}/conversations.replies`);
  url.searchParams.set("channel", channel);
  url.searchParams.set("ts", ts);
  url.searchParams.set("limit", "50");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = await res.json();

  if (!data.ok) {
    return NextResponse.json(
      { status: "error", slack_error: data.error },
      { status: 502 },
    );
  }

  const messages = (data.messages || []) as SlackMessage[];
  const after = req.nextUrl.searchParams.get("after");
  const afterNum = after ? Number(after) : null;

  const botReplies = messages.filter((m) => {
    if (m.ts === ts || !isBotMessage(m)) return false;
    if (afterNum !== null && !Number.isNaN(afterNum)) {
      // Only replies posted after our latest user message (continue-thread safe)
      if (!(Number(m.ts) > afterNum)) return false;
    }
    return Boolean(messageBody(m).trim());
  });

  const final = [...botReplies]
    .reverse()
    .find((m) => !isAck(messageBody(m)));

  if (final) {
    return NextResponse.json({
      status: "done",
      reply: messageBody(final),
      ts: final.ts,
    });
  }

  const waiting = botReplies.some((m) => isAck(messageBody(m)));
  return NextResponse.json({
    status: waiting ? "waiting" : "pending",
    reply: null,
  });
}

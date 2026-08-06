"use client";

import { rehydrateFlatReply } from "@/lib/slack-blocks";
import type { ReactNode } from "react";

/**
 * Slack-like mrkdwn renderer for agent replies.
 * Preserves blank-line section gaps the way Slack does, and styles
 * bold / body with Slack-similar contrast in light and dark mode.
 */

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // code → URL → @mention → #channel → **bold** → *bold* → _italic_ → ~strike~
  const pattern =
    /(`+)([^`]+?)\1|<(https?:\/\/[^|>]+)(?:\|([^>]*))?>|<(@[UW][A-Z0-9]+|![A-Za-z0-9]+)(?:\|([^>]*))?>|<(#[A-Z0-9]+)(?:\|([^>]*))?>|(\*\*)([^*]+)\*\*|(\*)([^*]+)\*|(_)([^_]+)_|(~)([^~]+)~/g;

  let last = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(decodeEntities(text.slice(last, match.index)));
    }

    const key = `${keyPrefix}-${i++}`;

    if (match[1] && match[2] !== undefined) {
      nodes.push(
        <code
          key={key}
          className="rounded-[3px] bg-black/5 px-1 py-0.5 font-mono text-[0.9em] text-[#e01e5a] dark:bg-white/10 dark:text-[#e8829a]"
        >
          {decodeEntities(match[2])}
        </code>,
      );
    } else if (match[3]) {
      const href = match[3];
      const label = match[4] ? decodeEntities(match[4]) : href;
      nodes.push(
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1264a3] hover:underline dark:text-[#1d9bd1]"
        >
          {label}
        </a>,
      );
    } else if (match[5]) {
      const raw = match[5];
      const label = match[6]
        ? decodeEntities(match[6])
        : raw.startsWith("!")
          ? raw.slice(1)
          : raw.replace(/^@/, "");
      nodes.push(
        <span
          key={key}
          className="rounded-[3px] bg-[#1d9bd1]/15 px-1 font-medium text-[#0b4c8c] dark:bg-[#1d9bd1]/25 dark:text-[#1d9bd1]"
        >
          @{label.replace(/^@/, "")}
        </span>,
      );
    } else if (match[7]) {
      const label = match[8] ? decodeEntities(match[8]) : match[7];
      nodes.push(
        <span
          key={key}
          className="rounded-[3px] bg-[#1d9bd1]/15 px-1 font-medium text-[#0b4c8c] dark:bg-[#1d9bd1]/25 dark:text-[#1d9bd1]"
        >
          #{label.replace(/^#/, "")}
        </span>,
      );
    } else if (match[9] && match[10] !== undefined) {
      nodes.push(
        <strong key={key} className="font-bold text-[#1d1c1d] dark:text-[#f8f8f8]">
          {renderInline(match[10], `${key}-i`)}
        </strong>,
      );
    } else if (match[11] && match[12] !== undefined) {
      nodes.push(
        <strong key={key} className="font-bold text-[#1d1c1d] dark:text-[#f8f8f8]">
          {renderInline(match[12], `${key}-i`)}
        </strong>,
      );
    } else if (match[13] && match[14] !== undefined) {
      nodes.push(
        <em key={key} className="italic text-[#1d1c1d]/90 dark:text-[#d1d2d3]">
          {renderInline(match[14], `${key}-i`)}
        </em>,
      );
    } else if (match[15] && match[16] !== undefined) {
      nodes.push(
        <s key={key} className="text-[#616061] dark:text-[#ababad]">
          {renderInline(match[16], `${key}-i`)}
        </s>,
      );
    }

    last = match.index + match[0].length;
  }

  if (last < text.length) {
    nodes.push(decodeEntities(text.slice(last)));
  }

  return nodes;
}

/** Entire line is a single bold span (optional trailing punctuation). */
function isBoldOnlyLine(line: string): boolean {
  const t = line.trim();
  return (
    /^\*\*[^*]+\*\*:?$/.test(t) ||
    /^\*[^*]+\*:?$/.test(t)
  );
}

function isBullet(line: string): boolean {
  return /^[-*•]\s+\S/.test(line.trim()) && !isBoldOnlyLine(line);
}

function isNumbered(line: string): boolean {
  return /^\d+[.)]\s+\S/.test(line.trim());
}

function isQuote(line: string): boolean {
  return /^>\s?/.test(line);
}

function stripBullet(line: string): string {
  return line.trim().replace(/^[-*•]\s+/, "");
}

function stripNumbered(line: string): string {
  return line.trim().replace(/^\d+[.)]\s+/, "");
}

type Row =
  | { type: "spacer" }
  | { type: "divider" }
  | { type: "code"; content: string }
  | { type: "quote"; lines: string[] }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "title"; text: string }
  | { type: "line"; text: string };

function parseRows(raw: string): Row[] {
  const lines = rehydrateFlatReply(raw).replace(/\r\n/g, "\n").split("\n");
  const rows: Row[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    const fence = line.match(/^```(\w+)?\s*$/);
    if (fence) {
      const body: string[] = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        body.push(lines[i]);
        i += 1;
      }
      i += 1;
      rows.push({ type: "code", content: body.join("\n") });
      continue;
    }

    if (!line.trim()) {
      if (rows.length > 0 && rows[rows.length - 1].type !== "spacer") {
        rows.push({ type: "spacer" });
      }
      i += 1;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      rows.push({ type: "divider" });
      i += 1;
      continue;
    }

    if (isQuote(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && isQuote(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      rows.push({ type: "quote", lines: quoteLines });
      continue;
    }

    if (isBullet(line) || isNumbered(line)) {
      const ordered = isNumbered(line);
      const items: string[] = [];
      while (
        i < lines.length &&
        (ordered ? isNumbered(lines[i]) : isBullet(lines[i]))
      ) {
        items.push(ordered ? stripNumbered(lines[i]) : stripBullet(lines[i]));
        i += 1;
      }
      rows.push({ type: "list", ordered, items });
      continue;
    }

    if (isBoldOnlyLine(line)) {
      rows.push({ type: "title", text: line.trim() });
      i += 1;
      continue;
    }

    rows.push({ type: "line", text: line });
    i += 1;
  }

  while (rows[0]?.type === "spacer") rows.shift();
  while (rows[rows.length - 1]?.type === "spacer") rows.pop();

  return rows;
}

export default function SlackReply({ text }: { text: string }) {
  const rows = parseRows(text);

  return (
    <div className="font-sans text-[15px] leading-[1.466] text-[#1d1c1d] dark:text-[#d1d2d3]">
      {rows.map((row, idx) => {
        const key = `r-${idx}`;

        if (row.type === "spacer") {
          return <div key={key} className="h-3" aria-hidden />;
        }

        if (row.type === "divider") {
          return (
            <hr
              key={key}
              className="my-3 border-0 border-t border-[#ddd] dark:border-[#565856]"
            />
          );
        }

        if (row.type === "code") {
          return (
            <pre
              key={key}
              className="my-2 overflow-x-auto rounded-md border border-black/10 bg-[#f8f8f8] px-3 py-2 font-mono text-[13px] leading-snug text-[#1d1c1d] dark:border-white/10 dark:bg-[#1a1d21] dark:text-[#d1d2d3]"
            >
              <code>{decodeEntities(row.content)}</code>
            </pre>
          );
        }

        if (row.type === "quote") {
          return (
            <blockquote
              key={key}
              className="my-1 border-l-[3px] border-[#ddd] pl-3 text-[#616061] dark:border-[#565856] dark:text-[#ababad]"
            >
              {row.lines.map((line, li) => (
                <p key={`${key}-q-${li}`} className={li > 0 ? "mt-1" : undefined}>
                  {line.trim()
                    ? renderInline(line, `${key}-q-${li}`)
                    : "\u00A0"}
                </p>
              ))}
            </blockquote>
          );
        }

        if (row.type === "list") {
          const ListTag = row.ordered ? "ol" : "ul";
          return (
            <ListTag
              key={key}
              className={
                row.ordered
                  ? "my-1 list-decimal space-y-1 pl-[1.4rem] marker:font-normal marker:text-[#616061] dark:marker:text-[#ababad]"
                  : "my-1 list-disc space-y-1 pl-[1.4rem] marker:text-[#616061] dark:marker:text-[#ababad]"
              }
            >
              {row.items.map((item, ii) => (
                <li key={`${key}-li-${ii}`} className="pl-1">
                  {renderInline(item, `${key}-li-${ii}`)}
                </li>
              ))}
            </ListTag>
          );
        }

        if (row.type === "title") {
          return (
            <p
              key={key}
              className="mt-1 font-bold text-[#1d1c1d] dark:text-[#f8f8f8]"
            >
              {renderInline(row.text, `${key}-t`)}
            </p>
          );
        }

        return (
          <p key={key} className="min-h-[1.466em]">
            {renderInline(row.text, `${key}-l`)}
          </p>
        );
      })}
    </div>
  );
}

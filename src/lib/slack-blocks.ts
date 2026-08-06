/**
 * Convert Slack message blocks (esp. rich_text) into mrkdwn-ish text
 * that SlackReply can render. Prefer this over the flattened `text` field.
 */

type TextStyle = {
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  code?: boolean;
};

type AnyEl = {
  type?: string;
  text?: string;
  name?: string;
  url?: string;
  user_id?: string;
  channel_id?: string;
  range?: string;
  style?: TextStyle | string;
  elements?: AnyEl[];
  indent?: number;
  border?: number;
  fields?: Array<{ type?: string; text?: string }>;
};

function asTextStyle(style: TextStyle | string | undefined): TextStyle | undefined {
  if (!style || typeof style === "string") return undefined;
  return style;
}

function applyStyle(text: string, style?: TextStyle): string {
  if (!text) return "";
  let out = text;
  if (style?.code) out = `\`${out}\``;
  if (style?.bold) out = `*${out}*`;
  if (style?.italic) out = `_${out}_`;
  if (style?.strike) out = `~${out}~`;
  return out;
}

function renderInlineElements(elements: AnyEl[] | undefined): string {
  if (!elements?.length) return "";
  return elements
    .map((el) => {
      switch (el.type) {
        case "text":
          return applyStyle(el.text || "", asTextStyle(el.style));
        case "link": {
          const url = el.url || el.text || "";
          const linked = el.text ? `<${url}|${el.text}>` : `<${url}>`;
          return applyStyle(linked, asTextStyle(el.style));
        }
        case "emoji":
          return el.name ? `:${el.name}:` : "";
        case "user":
          return el.user_id ? `<@${el.user_id}>` : "";
        case "channel":
          return el.channel_id ? `<#${el.channel_id}>` : "";
        case "broadcast":
          return el.range ? `<!${el.range}>` : "";
        default:
          return el.text || "";
      }
    })
    .join("");
}

function renderRichTextList(el: AnyEl): string {
  const listStyle = typeof el.style === "string" ? el.style : "bullet";
  const ordered = listStyle === "ordered";
  const indent = "  ".repeat(el.indent || 0);
  return (el.elements || [])
    .map((item, idx) => {
      const body = renderInlineElements(item.elements);
      const marker = ordered ? `${idx + 1}.` : "•";
      return `${indent}${marker} ${body}`;
    })
    .join("\n");
}

function renderRichTextBlock(block: AnyEl): string {
  const parts: string[] = [];
  for (const el of block.elements || []) {
    switch (el.type) {
      case "rich_text_section": {
        // Empty section ≈ blank line in Slack
        parts.push(renderInlineElements(el.elements));
        break;
      }
      case "rich_text_list":
        parts.push(renderRichTextList(el));
        break;
      case "rich_text_preformatted":
        parts.push(`\`\`\`\n${renderInlineElements(el.elements)}\n\`\`\``);
        break;
      case "rich_text_quote":
        parts.push(
          renderInlineElements(el.elements)
            .split("\n")
            .map((line) => `> ${line}`)
            .join("\n"),
        );
        break;
      default:
        if (el.elements) parts.push(renderInlineElements(el.elements));
        else if (el.text) parts.push(el.text);
    }
  }
  // Keep empty sections as blank lines for Slack-like spacing
  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

type SlackTextObject = {
  type?: string;
  text?: string;
};

type SlackBlock = {
  type?: string;
  text?: SlackTextObject | string;
  elements?: AnyEl[];
  fields?: Array<{ type?: string; text?: string }>;
};

function textObjectValue(text: SlackTextObject | string | undefined): string {
  if (!text) return "";
  if (typeof text === "string") return text;
  return text.text || "";
}

/** Build display mrkdwn from a Slack message's blocks array. */
export function blocksToMrkdwn(blocks: unknown): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "";

  const parts: string[] = [];

  for (const raw of blocks) {
    const block = raw as SlackBlock;

    switch (block.type) {
      case "rich_text":
        parts.push(renderRichTextBlock(block as AnyEl));
        break;
      case "header": {
        const t = textObjectValue(block.text);
        if (t) parts.push(`*${t}*`);
        break;
      }
      case "section": {
        const sectionText = textObjectValue(block.text);
        if (sectionText) parts.push(sectionText);
        if (block.fields?.length) {
          for (const field of block.fields) {
            if (field.text) parts.push(field.text);
          }
        }
        break;
      }
      case "divider":
        parts.push("---");
        break;
      case "context": {
        const ctx = (block.elements || [])
          .map((el) => {
            if (typeof el.text === "string") return el.text;
            return "";
          })
          .filter(Boolean)
          .join(" ");
        if (ctx) parts.push(`_${ctx}_`);
        break;
      }
      default:
        break;
    }
  }

  return parts
    .map((p) => p.replace(/[ \t]+$/gm, ""))
    .filter((p) => p.length > 0)
    .join("\n\n")
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * When Slack only gives a flattened single-line fallback, try to restore
 * structure from common agent patterns (labels, bullets, ---).
 */
export function rehydrateFlatReply(text: string): string {
  if (!text) return "";
  if (/\n/.test(text)) {
    return text.replace(/\r\n/g, "\n");
  }

  let out = ` ${text} `;

  // Horizontal rules
  out = out.replace(/\s*---\s*/g, "\n\n---\n\n");

  // Bullets
  out = out.replace(/\s*•\s+/g, "\n• ");

  // Numbered lists (require a capital after so "family of 4. Offer" is safe)
  out = out.replace(/\s([1-9]\d?)\.\s+(?=[A-Z“"‘'])/g, "\n$1. ");

  // Section titles (no trailing colon required)
  const titles = [
    "Greenfield brief + scaffold",
    "Copy / variant scaffold",
    "Structured brief (greenfield)",
    "Structured brief",
    "Brand rules",
    "Gaps",
  ];
  for (const title of titles) {
    out = out.replace(
      new RegExp(`\\s(${escapeRegExp(title)})(?=\\s)`, "gi"),
      "\n\n*$1*\n",
    );
  }

  // Field labels that end with :
  const fields = [
    "Objective",
    "Audience",
    "Offer",
    "Constraints",
    "CTAs",
    "CTA",
    "Asset notes",
    "Gaps",
    "Brand rules",
  ];
  out = out.replace(
    new RegExp(`\\s(${fields.map(escapeRegExp).join("|")}):\\s*`, "gi"),
    "\n\n*$1:*\n",
  );

  // Hook lines: Hook A — …
  out = out.replace(/\s(Hook\s+[A-Z])\s*[—\-]\s*/gi, "\n\n*$1 —* ");

  out = out
    .replace(/[^\S\n]{2,}/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  // Any remaining "Label:" at line start → bold
  out = out.replace(
    /^(?![\s*_•\d])([A-Z][A-Za-z0-9 /+_-]{1,40}):\s*/gm,
    "*$1:*\n",
  );

  return out.trim();
}

/** Pick the best display string from a Slack message object. */
export function messageToReplyText(msg: {
  text?: string;
  blocks?: unknown;
}): string {
  const fromBlocks = blocksToMrkdwn(msg.blocks);
  if (fromBlocks) return fromBlocks;

  const flat = (msg.text || "").trim();
  if (!flat) return "";
  return rehydrateFlatReply(flat);
}

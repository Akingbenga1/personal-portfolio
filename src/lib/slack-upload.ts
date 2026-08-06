const SLACK_API = "https://slack.com/api";

export const MAX_FILES = 2;
export const MAX_FILE_BYTES = 1 * 1024 * 1024; // 1 MB per file

type SlackFileShare = {
  ts?: string;
};

type SlackFile = {
  id?: string;
  name?: string;
  title?: string;
  mimetype?: string;
  permalink?: string;
  url_private?: string;
  shares?: {
    public?: Record<string, SlackFileShare[]>;
    private?: Record<string, SlackFileShare[]>;
  };
};

export type UploadedSlackFile = {
  id: string;
  title: string;
};

export type SharedSlackFile = UploadedSlackFile & {
  permalink?: string;
  mimetype?: string;
};

function extractShareTs(file: SlackFile | undefined, channelId: string): string | null {
  if (!file?.shares) return null;
  for (const visibility of ["public", "private"] as const) {
    const entries = file.shares[visibility]?.[channelId];
    if (Array.isArray(entries) && entries[0]?.ts) {
      return entries[0].ts;
    }
  }
  return null;
}

async function slackForm(
  token: string,
  method: string,
  fields: Record<string, string>,
): Promise<Record<string, unknown>> {
  const body = new URLSearchParams(fields);
  const res = await fetch(`${SLACK_API}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/x-www-form-urlencoded; charset=utf-8",
    },
    body,
  });
  return (await res.json()) as Record<string, unknown>;
}

async function slackJson(
  token: string,
  method: string,
  payload: unknown,
): Promise<Record<string, unknown>> {
  const res = await fetch(`${SLACK_API}/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as Record<string, unknown>;
}

/** Stage one file: get upload URL, POST bytes, return file_id + title. */
export async function stageSlackFile(
  token: string,
  file: File,
): Promise<UploadedSlackFile> {
  const length = file.size;
  if (length <= 0) {
    throw new Error(`empty_file:${file.name}`);
  }
  if (length > MAX_FILE_BYTES) {
    throw new Error(`file_too_large:${file.name}`);
  }

  const filename = file.name || "upload.bin";
  const urlRes = await slackForm(token, "files.getUploadURLExternal", {
    filename,
    length: String(length),
  });

  if (!urlRes.ok) {
    throw new Error(
      `get_upload_url_failed:${String(urlRes.error || "unknown")}`,
    );
  }

  const uploadUrl = urlRes.upload_url as string;
  const fileId = urlRes.file_id as string;
  const bytes = Buffer.from(await file.arrayBuffer());

  const put = await fetch(uploadUrl, {
    method: "POST",
    body: bytes,
  });

  if (!put.ok) {
    throw new Error(`upload_bytes_failed:${filename}:${put.status}`);
  }

  return { id: fileId, title: filename };
}

async function filesInfo(token: string, fileId: string): Promise<SlackFile | null> {
  const info = await slackForm(token, "files.info", { file: fileId });
  if (!info.ok) return null;
  return (info.file as SlackFile) || null;
}

async function waitForShareTs(
  token: string,
  fileId: string,
  channelId: string,
  attempts = 12,
): Promise<string | null> {
  for (let i = 0; i < attempts; i++) {
    await new Promise((r) => setTimeout(r, 400));
    const meta = await filesInfo(token, fileId);
    const ts = extractShareTs(meta || undefined, channelId);
    if (ts) return ts;
  }
  return null;
}

async function findRecentCommentTs(
  token: string,
  channelId: string,
  initialComment: string,
): Promise<string | null> {
  const history = await slackForm(token, "conversations.history", {
    channel: channelId,
    limit: "10",
  });
  if (!history.ok || !Array.isArray(history.messages)) return null;

  const needle = initialComment.trim();
  for (const msg of history.messages as Array<{ ts?: string; text?: string }>) {
    if (msg.text?.trim() === needle && msg.ts) return msg.ts;
  }
  for (const msg of history.messages as Array<{ ts?: string; text?: string }>) {
    if (msg.ts && msg.text && needle.includes(msg.text.trim().slice(0, 40))) {
      return msg.ts;
    }
  }
  return null;
}

/**
 * One Slack message: files + @mention + prompt together.
 * Optional threadTs continues an existing thread instead of starting a new one.
 */
export async function shareFilesWithMention(options: {
  token: string;
  channelId: string;
  botUserId: string;
  prompt: string;
  files: UploadedSlackFile[];
  threadTs?: string;
}): Promise<{
  ts: string;
  messageTs: string;
  channel: string;
  sharedFiles: SharedSlackFile[];
  continued: boolean;
}> {
  const { token, channelId, botUserId, prompt, files, threadTs } = options;
  const continued = Boolean(threadTs);
  const initialComment = `<@${botUserId}> ${prompt}`;

  const payload: Record<string, unknown> = {
    files: files.map((f) => ({ id: f.id, title: f.title })),
    channel_id: channelId,
    initial_comment: initialComment,
  };
  if (threadTs) {
    payload.thread_ts = threadTs;
  }

  const complete = await slackJson(token, "files.completeUploadExternal", payload);

  if (!complete.ok) {
    throw new Error(
      `complete_upload_failed:${String(complete.error || "unknown")}`,
    );
  }

  const returned = (complete.files as SlackFile[] | undefined) || [];
  let messageTs =
    returned.map((f) => extractShareTs(f, channelId)).find(Boolean) || null;

  if (!messageTs && files[0]) {
    messageTs = await waitForShareTs(token, files[0].id, channelId);
  }

  if (!messageTs && !threadTs) {
    messageTs = await findRecentCommentTs(token, channelId, initialComment);
  }

  // Parent for polling: existing thread root, or this new message as root
  const pollTs = threadTs || messageTs;
  if (!pollTs) {
    throw new Error("share_ts_missing");
  }

  // If we continued and never got messageTs, use parent as a stand-in for afterTs
  const resolvedMessageTs = messageTs || pollTs;

  const sharedFiles: SharedSlackFile[] = [];
  for (const staged of files) {
    const meta = await filesInfo(token, staged.id);
    sharedFiles.push({
      id: staged.id,
      title: meta?.title || meta?.name || staged.title,
      permalink: meta?.permalink,
      mimetype: meta?.mimetype,
    });
  }

  return {
    ts: pollTs,
    messageTs: resolvedMessageTs,
    channel: channelId,
    sharedFiles,
    continued,
  };
}

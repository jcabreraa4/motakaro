import type { ToolContext } from 'eve/tools';

import { api } from '@workspace/backend/_generated/api';
import { downloadFile, readAttachment, uploadFile } from '@workspace/records/utils/files';
import { isTelegram } from '@workspace/records/utils/medium';

import { runConvex } from '@/agent/lib/convex';
import { sendFile } from '@/agent/lib/telegram';

type FileContext = Pick<ToolContext, 'session' | 'getSandbox'>;

// Attached, Generated or Library
async function findFile(source: string, ctx: FileContext) {
  if (/[./]/.test(source)) return await readAttachment(source, ctx);

  const convex = await runConvex(ctx);
  const file = await convex.query(api.multimedia.get, { id: source });
  return file && { name: file.name, type: file.type, data: file.url };
}

export async function readImage(source: string, ctx: FileContext) {
  const file = await findFile(source, ctx);
  return file?.data;
}

// Links Expire
export async function readFile(source: string, ctx: FileContext) {
  const file = await findFile(source, ctx);
  if (!file?.data) throw new Error('File not found');
  return { ...file, data: typeof file.data === 'string' ? await downloadFile(file.data) : file.data };
}

// Attached Without Link
export async function readImageUrl(source: string, ctx: FileContext) {
  const file = await findFile(source, ctx);
  return file?.data instanceof Uint8Array ? `data:${file.type};base64,${Buffer.from(file.data).toString('base64')}` : file?.data;
}

// Removed with the Thread
export async function saveFile(file: { name: string; type: string; data: Uint8Array }, ctx: Pick<ToolContext, 'session'>) {
  const convex = await runConvex(ctx);
  const sessionId = ctx.session.parent?.rootSessionId ?? ctx.session.id; // Subagents Have Another
  const thread = await convex.query(api.threads.get, { sessionId });
  if (!thread) throw new Error('Thread not found');

  // Create File
  const { name, type, data } = file;
  const id = await convex.mutation(api.multimedia.create, {
    name: `${name}.${type.split('/')[1]!.replace('mpeg', 'mp3')}`,
    key: await uploadFile(convex, file),
    bucket: 'private',
    type,
    size: data.length,
    target: thread._id
  });

  // Show in Telegram
  if (isTelegram(ctx)) await sendFile(String(ctx.session.auth.current!.attributes.chat_id), file);
  return id;
}

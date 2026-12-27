import type { ToolContext } from 'eve/tools';

import { api } from '@workspace/backend/_generated/api';
import { downloadFile, readAttachment, uploadFile } from '@workspace/records/utils/files';

import { runConvex } from '@/agent/lib/convex';

type FileContext = Pick<ToolContext, 'session' | 'getSandbox'>;

// Attached Files Are in the Sandbox, Generated Ones and the Library in the App
async function findFile(source: string, ctx: FileContext) {
  if (source.startsWith('/')) return await readAttachment(source, ctx);

  const convex = await runConvex(ctx);
  const file = await convex.query(api.multimedia.get, { id: source });
  return file && { name: file.name, type: file.type, data: file.url };
}

export async function readImage(source: string, ctx: FileContext) {
  const file = await findFile(source, ctx);
  return file?.data;
}

// Whole File, Since Links Expire
export async function readFile(source: string, ctx: FileContext) {
  const file = await findFile(source, ctx);
  if (!file?.data) throw new Error('File not found');
  return { ...file, data: typeof file.data === 'string' ? await downloadFile(file.data) : file.data };
}

// Attached Images Have No Link, so They Are Sent Whole
export async function readImageUrl(source: string, ctx: FileContext) {
  const file = await findFile(source, ctx);
  return file?.data instanceof Uint8Array ? `data:${file.type};base64,${Buffer.from(file.data).toString('base64')}` : file?.data;
}

// Files Belong to the Thread, so They Are Removed With It
export async function saveFile(file: { name: string; type: string; data: Uint8Array }, ctx: Pick<ToolContext, 'session'>) {
  const convex = await runConvex(ctx);
  const sessionId = ctx.session.parent?.rootSessionId ?? ctx.session.id; // Subagents Have Their Own Session
  const thread = await convex.query(api.threads.get, { sessionId });
  if (!thread) throw new Error('Thread not found');

  // Create File
  const { name, type, data } = file;
  return await convex.mutation(api.multimedia.create, {
    name: `${name}.${type.split('/')[1]!.replace('mpeg', 'mp3')}`,
    key: await uploadFile(convex, file),
    bucket: 'private',
    type,
    size: data.length,
    target: thread._id
  });
}

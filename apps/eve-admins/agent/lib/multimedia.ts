import type { ToolContext } from 'eve/tools';

import { api } from '@workspace/backend/_generated/api';

import { runConvex } from '@/agent/lib/convex';

type ImageContext = Pick<ToolContext, 'session' | 'getSandbox'>;

// Attached Images Are in the Sandbox, Generated Ones in the App
export async function readImage(source: string, ctx: ImageContext) {
  if (source.startsWith('/')) {
    const sandbox = await ctx.getSandbox();
    return await sandbox.readBinaryFile({ path: source });
  }

  const convex = await runConvex(ctx);
  const file = await convex.query(api.multimedia.get, { id: source });
  return file?.url;
}

// Attached Images Have No Link, so They Are Sent Whole
export async function readImageUrl(source: string, ctx: ImageContext) {
  const image = await readImage(source, ctx);
  if (!(image instanceof Uint8Array)) return image;

  const type = source.split('.').pop()!.toLowerCase().replace('jpg', 'jpeg');
  return `data:image/${type};base64,${Buffer.from(image).toString('base64')}`;
}

// Files Belong to the Thread, so They Are Removed With It
export async function saveFile(file: { name: string; type: string; data: Uint8Array }, ctx: Pick<ToolContext, 'session'>) {
  const convex = await runConvex(ctx);
  const sessionId = ctx.session.parent?.rootSessionId ?? ctx.session.id; // Subagents Have Their Own Session
  const thread = await convex.query(api.threads.get, { sessionId });
  if (!thread) throw new Error('Thread not found');

  // Upload File
  const { name, type, data } = file;
  const { key, url } = await convex.mutation(api.multimedia.sharedPrivateUpload, {});
  const response = await fetch(url, { method: 'PUT', headers: { 'content-type': type }, body: Buffer.from(data) });
  if (!response.ok) throw new Error(`Upload failed with ${response.status}`);
  await convex.mutation(api.multimedia.sharedPrivateSync, { key });

  // Create File
  return await convex.mutation(api.multimedia.create, {
    name: `${name}.${type.split('/')[1]!.replace('mpeg', 'mp3')}`,
    key,
    bucket: 'private',
    type,
    size: data.length,
    target: thread._id
  });
}

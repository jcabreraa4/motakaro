import type { ConvexHttpClient } from 'convex/browser';
import type { MessageContent } from 'eve/channels';
import type { SessionAuthContext } from 'eve/context';
import type { HookContext } from 'eve/hooks';
import type { ToolContext } from 'eve/tools';

import { api } from '@workspace/backend/_generated/api';
import type { Thread } from '@workspace/backend/schema';
import { uploadFile } from '@workspace/records/utils/files';

interface SentFile {
  name: string;
  type: string;
  data: Uint8Array;
}

interface Attachment {
  name: string;
  type: string;
  size: number;
  key: string;
}

type RunConvex = (ctx: Pick<ToolContext, 'session'>) => Promise<ConvexHttpClient>;

// Travel in the Attributes
export async function uploadAttachments(convex: ConvexHttpClient, files: (SentFile | Promise<SentFile>)[]) {
  return await Promise.all(
    files.map(async (file) => {
      try {
        const { name, type, data } = await file;
        const attachment: Attachment = { name, type, size: data.length, key: await uploadFile(convex, { type, data }) };
        return JSON.stringify(attachment);
      } catch {
        return ''; // Only Its Name Is Shown
      }
    })
  );
}

// Written in the App
export async function withThread(auth: SessionAuthContext | null, convex: ConvexHttpClient, message: MessageContent) {
  if (!auth) return auth;

  // Obtain Files
  const parts = typeof message === 'string' ? [{ type: 'text' as const, text: message }] : message;
  const files = parts.flatMap((part) => {
    if (part.type !== 'file' || typeof part.data !== 'string' || !part.data.startsWith('data:')) return [];
    return { name: part.filename ?? 'File', type: part.mediaType, data: new Uint8Array(Buffer.from(part.data.split(',')[1]!, 'base64')) };
  });

  // Return Attributes
  const text = parts.map((part) => (part.type === 'text' ? part.text : '')).join('');
  return { ...auth, attributes: { ...auth.attributes, threadName: text.trim() || files[0]?.name || '', files: await uploadAttachments(convex, files) } };
}

// Once the Thread Exists
export async function saveThread(ctx: HookContext<'turn.started'>, runConvex: RunConvex) {
  const { threadName, files = [] } = ctx.session.auth.current?.attributes ?? {};
  if (typeof threadName !== 'string') return [];

  // Save Thread
  const convex = await runConvex(ctx);
  const sessionId = ctx.session.id;
  await convex.mutation(api.threads.upsert, { sessionId, name: threadName });
  const thread = files.length && (await convex.query(api.threads.get, { sessionId }));
  if (!thread) return [];

  // Save Files
  const ids = await Promise.all([files].flat().map((file) => (file ? convex.mutation(api.multimedia.sharedAttach, { thread: thread._id, ...(JSON.parse(file) as Attachment) }).catch(() => null) : null)));
  ctx.emitData('attachments', ids, { scope: 'session', id: ctx.session.turn.id });
  return ids.filter((id) => id !== null);
}

// Active Ones Go First
export async function trackThread(ctx: Pick<ToolContext, 'session'>, runConvex: RunConvex, status?: Thread['status']) {
  const convex = await runConvex(ctx).catch(() => null);
  await convex?.mutation(api.threads.track, { sessionId: ctx.session.id, status }).catch(() => null);
}

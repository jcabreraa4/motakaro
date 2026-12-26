import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, internalMutation } from './_generated/server';
import { getAdminAuth, getClientOrganization } from './auth';
import { buckets } from './buckets';

type Target = Doc<'attachments'>['target'];

// Edits Can Be Undone, so Files Wait Before Leaving a Document
const undoDuration = 24 * 60 * 60 * 1000;

// File Attachments

export function getAttachment(ctx: QueryCtx | MutationCtx, multimediaId: Id<'multimedia'>, target: Target) {
  return ctx.db
    .query('attachments')
    .withIndex('by_multimediaId_target', (q) => q.eq('multimediaId', multimediaId).eq('target', target))
    .first();
}

export async function attachFile(ctx: MutationCtx, multimediaId: Id<'multimedia'>, target: Target) {
  // Check Attachment
  if (await getAttachment(ctx, multimediaId, target)) return;

  // Create Attachment
  await ctx.db.insert('attachments', { target, multimediaId, updated: Date.now() });
}

// Files Are Removed With Their Last Attachment
export async function detachFile(ctx: MutationCtx, multimediaId: Id<'multimedia'>, target: Target) {
  // Remove Attachment
  const attachment = await getAttachment(ctx, multimediaId, target);
  if (!attachment) return;
  await ctx.db.delete(attachment._id);

  // Check Others
  const other = await ctx.db
    .query('attachments')
    .withIndex('by_multimediaId_target', (q) => q.eq('multimediaId', multimediaId))
    .first();
  if (other) return;

  // Remove File
  const file = await ctx.db.get(multimediaId);
  if (!file) return;
  await ctx.db.delete(file._id);
  await buckets[file.bucket].deleteObject(ctx, file.key);
}

// Clients Also See the Files of Their Documents
export async function canOpenFile(ctx: QueryCtx | MutationCtx, file: Doc<'multimedia'>) {
  // Filter Admins
  if (await getAdminAuth(ctx)) return true;

  // Check Library
  const organization = await getClientOrganization(ctx);
  if (!organization) return false;
  if (file.organizationId === organization._id && file.clientVisible) return true;

  // Check Documents
  const attachments = await ctx.db
    .query('attachments')
    .withIndex('by_multimediaId_target', (q) => q.eq('multimediaId', file._id))
    .collect();
  const documents = await Promise.all(attachments.map(({ target }) => (target === 'library' ? null : ctx.db.get(target))));
  return documents.some((document) => document?.organizationId === organization._id && document.clientVisible);
}

// Document Attachments

function findFiles(ctx: MutationCtx, content: string) {
  const links = content.matchAll(/\/api\/multimedia\/(\w+)/g);
  const ids = [...links].map(([, id]) => ctx.db.normalizeId('multimedia', id!));
  return [...new Set(ids)].filter((id) => id !== null);
}

export async function updateDocumentFiles(ctx: MutationCtx, document: Doc<'documents'>, content: string) {
  const files = findFiles(ctx, content);

  // Attach Files
  for (const id of files) {
    const file = await ctx.db.get(id);
    if (file && (await canOpenFile(ctx, file))) await attachFile(ctx, id, document._id);
  }

  // Detach Files Later
  const removed = findFiles(ctx, document.content).filter((id) => !files.includes(id));
  for (const id of removed) {
    await ctx.scheduler.runAfter(undoDuration, internal.attachments.internalDetach, { multimediaId: id, documentId: document._id });
  }
}

export async function removeDocumentFiles(ctx: MutationCtx, documentId: Id<'documents'>) {
  const attachments = await ctx.db
    .query('attachments')
    .withIndex('by_target', (q) => q.eq('target', documentId))
    .collect();
  await Promise.all(attachments.map((attachment) => detachFile(ctx, attachment.multimediaId, documentId)));
}

// Internal Mutations

export const internalDetach = internalMutation({
  args: {
    multimediaId: v.id('multimedia'),
    documentId: v.id('documents')
  },
  handler: async (ctx, args) => {
    // Check Document
    const document = await ctx.db.get(args.documentId);
    if (document && findFiles(ctx, document.content).includes(args.multimediaId)) return;

    // Detach File
    await detachFile(ctx, args.multimediaId, args.documentId);
  }
});

// Links the Files and Documents Created Before This Table, Remove After the First Deploy
export const internalMigrate = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Link Documents
    const documents = await ctx.db.query('documents').collect();
    for (const document of documents) {
      for (const id of findFiles(ctx, document.content)) await attachFile(ctx, id, document._id);
    }

    // Link Library
    const migrated = await ctx.db
      .query('attachments')
      .withIndex('by_target', (q) => q.eq('target', 'library'))
      .first();
    if (migrated) return;
    const files = await ctx.db.query('multimedia').collect();
    for (const file of files) await attachFile(ctx, file._id, 'library');
  }
});

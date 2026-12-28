import { ConvexError } from 'convex/values';

import type { Doc } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';
import { verifyClientOrganization, verifyIdentity } from './auth';
import { isVisible } from './records';

// Threads Belong to One Person in One Organization, Admins Have None
export async function verifyOwner(ctx: QueryCtx | MutationCtx) {
  const { identity, issuer } = await verifyIdentity(ctx);
  const orgId = (identity.org_id as string) || undefined;
  if (issuer === 'clients' && !orgId) throw new ConvexError('Unauthorized');
  return { userId: identity.subject, orgId };
}

// Shared Threads Are Open to the Whole Organization
export async function canOpenThread(ctx: QueryCtx | MutationCtx, thread: Doc<'threads'>) {
  const { userId, orgId } = await verifyOwner(ctx);
  return !thread.removed && thread.orgId === orgId && (thread.userId === userId || !!thread.shared);
}

// Clients Only Open What Is Visible to Them
async function canOpenRecord(ctx: QueryCtx | MutationCtx, record: Doc<'documents'> | Doc<'multimedia'> | Doc<'resources'> | null) {
  const { issuer } = await verifyIdentity(ctx);
  if (issuer === 'admins') return true;
  if (!record || !('clientVisible' in record)) return false;
  const organization = await verifyClientOrganization(ctx);
  return isVisible(record, organization);
}

export async function canOpenTarget(ctx: QueryCtx | MutationCtx, target: Doc<'attachments'>['target'], file: Doc<'multimedia'> | null) {
  // Check Library
  if (target === 'library') return await canOpenRecord(ctx, file);

  // Check Thread, Document or Resource
  const record = await ctx.db.get(target);
  if (!record) return false;
  return 'sessionId' in record ? await canOpenThread(ctx, record) : await canOpenRecord(ctx, record);
}

// Files Open Wherever They Are Used
export async function canOpenFile(ctx: QueryCtx | MutationCtx, file: Doc<'multimedia'>) {
  const attachments = await ctx.db
    .query('attachments')
    .withIndex('by_multimediaId_target', (q) => q.eq('multimediaId', file._id))
    .collect();
  const opened = await Promise.all(attachments.map(({ target }) => canOpenTarget(ctx, target, file)));
  return opened.includes(true);
}

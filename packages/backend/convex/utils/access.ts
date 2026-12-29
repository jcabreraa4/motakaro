import { ConvexError } from 'convex/values';

import type { Doc } from '../_generated/dataModel';
import type { MutationCtx, QueryCtx } from '../_generated/server';
import { verifyClientOrganization, verifyIdentity } from './auth';
import { isVisible, verifyClientRecord } from './records';

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Person and Organization
export async function verifyOwner(ctx: QueryCtx | MutationCtx) {
  const { identity, issuer } = await verifyIdentity(ctx);
  const orgId = (identity.org_id as string) || undefined;
  if (issuer === 'clients' && !orgId) throw new ConvexError('Unauthorized');
  return { userId: identity.subject, orgId };
}

// Own or Shared
export async function canOpenThread(ctx: QueryCtx | MutationCtx, thread: Doc<'threads'>) {
  const { userId, orgId } = await verifyOwner(ctx);
  return !thread.removed && thread.orgId === orgId && (thread.userId === userId || !!thread.shared);
}

// Clients Need Visibility
async function canOpenRecord(ctx: QueryCtx | MutationCtx, record: Doc<'documents'> | Doc<'meetings'> | Doc<'multimedia'> | Doc<'posts'> | Doc<'resources'> | null) {
  const { issuer } = await verifyIdentity(ctx);
  if (issuer === 'admins') return true;
  if (!record) return false;
  const organization = await verifyClientOrganization(ctx);
  return isVisible(record, organization);
}

export async function canOpenTarget(ctx: QueryCtx | MutationCtx, target: Doc<'attachments'>['target'], file: Doc<'multimedia'> | null) {
  // Check Library
  if (target === 'library') return await canOpenRecord(ctx, file);

  // Check Thread or Record
  const record = await ctx.db.get(target);
  if (!record) return false;
  return 'sessionId' in record ? await canOpenThread(ctx, record) : await canOpenRecord(ctx, record);
}

// Open Where Used
export async function canOpenFile(ctx: QueryCtx | MutationCtx, file: Doc<'multimedia'>) {
  const attachments = await ctx.db
    .query('attachments')
    .withIndex('by_multimediaId_target', (q) => q.eq('multimediaId', file._id))
    .collect();
  const opened = await Promise.all(attachments.map(({ target }) => canOpenTarget(ctx, target, file)));
  return opened.includes(true);
}

// Resources Only for Admins
export async function verifyText(ctx: QueryCtx | MutationCtx, id: string) {
  // Verify Identity
  const { issuer } = await verifyIdentity(ctx);

  // Filter Clients
  if (issuer === 'admins') return;

  // Verify Organization
  const organization = await verifyClientOrganization(ctx);

  // Verify Document
  await verifyClientRecord({ ...ctx, organization }, 'documents', id);
}

// Clients Have a Prefix
export async function obtainKeyPrefix(ctx: QueryCtx | MutationCtx) {
  // Verify Identity
  const { issuer } = await verifyIdentity(ctx);

  // Filter Clients
  if (issuer === 'admins') return null;

  // Verify Organization
  const organization = await verifyClientOrganization(ctx);

  // Return Prefix
  return `${organization._id}/`;
}

export async function verifyKeyAccess(ctx: QueryCtx | MutationCtx, key: string) {
  // Obtain Prefix
  const prefix = await obtainKeyPrefix(ctx);
  if (prefix === null) return;

  // Check Ownership
  if (!key.startsWith(prefix) || !uuidPattern.test(key.slice(prefix.length))) {
    throw new ConvexError('Unauthorized');
  }
}

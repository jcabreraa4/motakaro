import { ProsemirrorSync } from '@convex-dev/prosemirror-sync';
import { ConvexError } from 'convex/values';

import { components } from './_generated/api';
import { DataModel, type Doc, type Id } from './_generated/dataModel';
import { MutationCtx, QueryCtx } from './_generated/server';
import { detachFiles, updateFiles } from './attachments';
import { verifyClientOrganization, verifyIdentity } from './auth';
import { verifyClientRecord } from './records';

export const prosemirror = new ProsemirrorSync(components.prosemirrorSync);

export async function removeContent(ctx: MutationCtx, id: Id<'documents'> | Id<'resources'>) {
  // Remove Snapshots and Steps
  await ctx.runMutation(components.prosemirrorSync.lib.deleteDocument, { id });

  // Remove Files
  await detachFiles(ctx, id);
}

export async function verifyAccess(ctx: QueryCtx | MutationCtx, id: string) {
  // Verify Identity
  const { issuer } = await verifyIdentity(ctx);

  // Filter Clients
  if (issuer === 'admins') return;

  // Verify Organization
  const organization = await verifyClientOrganization(ctx);

  // Verify Document
  await verifyClientRecord({ ...ctx, organization }, 'documents', id);
}

// Before Saving the Snapshot
export async function updateRecord(ctx: MutationCtx, record: Doc<'documents'> | Doc<'resources'>, content: string) {
  // Update Files
  await updateFiles(ctx, record._id, content);

  // Update Date
  await ctx.db.patch(record._id, { updated: Date.now() });
}

export const { getSnapshot, submitSnapshot, latestVersion, getSteps, submitSteps } = prosemirror.syncApi<DataModel>({
  checkRead: verifyAccess,
  checkWrite: verifyAccess,
  pruneSnapshots: true, // Not by Default
  onSnapshot: async (ctx, id, snapshot) => {
    // Obtain Document or Resource
    const record = await ctx.db.get(id as Id<'documents'> | Id<'resources'>);
    if (!record) throw new ConvexError('Document not found');

    // Update Record
    await updateRecord(ctx, record, snapshot);
  }
});

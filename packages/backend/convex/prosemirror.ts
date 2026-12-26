import { ProsemirrorSync } from '@convex-dev/prosemirror-sync';
import { ConvexError } from 'convex/values';

import { components } from './_generated/api';
import { DataModel, type Id } from './_generated/dataModel';
import { MutationCtx, QueryCtx } from './_generated/server';
import { removeDocumentFiles, updateDocumentFiles } from './attachments';
import { verifyClientOrganization, verifyIdentity } from './auth';

export const prosemirror = new ProsemirrorSync(components.prosemirrorSync);

export async function removeContent(ctx: MutationCtx, id: Id<'documents'>) {
  // Remove Snapshots and Steps
  await ctx.runMutation(components.prosemirrorSync.lib.deleteDocument, { id });

  // Remove Files
  await removeDocumentFiles(ctx, id);
}

async function verifyAccess(ctx: QueryCtx | MutationCtx, id: string) {
  // Verify Identity
  const { issuer } = await verifyIdentity(ctx);

  // Filter Clients
  if (issuer === 'admins') return;

  // Verify Organization
  const organization = await verifyClientOrganization(ctx);

  // Obtain Document
  const documentId = ctx.db.normalizeId('documents', id);
  const document = documentId && (await ctx.db.get(documentId));
  if (!document) throw new ConvexError('Document not found');

  // Check Access
  if (document.organizationId !== organization._id || !document.clientVisible) {
    throw new ConvexError('Unauthorized');
  }
}

export const { getSnapshot, submitSnapshot, latestVersion, getSteps, submitSteps } = prosemirror.syncApi<DataModel>({
  checkRead: verifyAccess,
  checkWrite: verifyAccess,
  onSnapshot: async (ctx, id, snapshot) => {
    // Obtain Document
    const document = await ctx.db.get(id as Id<'documents'>);
    if (!document) throw new ConvexError('Document not found');

    // Update Files
    await updateDocumentFiles(ctx, document, snapshot);

    // Update Document
    await ctx.db.patch(document._id, { content: snapshot, updated: Date.now() });
  }
});

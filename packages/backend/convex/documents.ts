import { v } from 'convex/values';

import { adminMutation, adminQuery, clientMutation, clientQuery } from './functions';
import { removeContent } from './prosemirror';
import type { Document } from './schema';
import { emptyPage, getPage, mapPage, pageArgs } from './utils/pages';
import { getClientRecord, getRecord, pickFields, verifyClientRecord, verifyRecord } from './utils/records';

// Fields for Clients
function toClient(document: Document) {
  return pickFields(document, ['_id', '_creationTime', 'name', 'clientNote', 'clientStarred', 'updated']);
}

export type ClientDocument = ReturnType<typeof toClient>;

export const browse = adminQuery({
  args: {
    ...pageArgs,
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { organizationId, ...args }) => {
    // Return Documents
    return await getPage(ctx, 'documents', args, { scope: { organizationId } });
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Document
    return await getRecord(ctx, 'documents', args.id);
  }
});

export const create = adminMutation({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Create Document
    return await ctx.db.insert('documents', {
      name: 'Untitled Document',
      note: '',
      starred: false,
      updated: Date.now(),
      clientVisible: false,
      clientStarred: false,
      organizationId: args.organizationId
    });
  }
});

export const remove = adminMutation({
  args: {
    id: v.id('documents')
  },
  handler: async (ctx, args) => {
    // Verify Document
    await verifyRecord(ctx, 'documents', args.id);

    // Remove Document
    await ctx.db.delete(args.id);
    await removeContent(ctx, args.id);
  }
});

export const update = adminMutation({
  args: {
    id: v.id('documents'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean()),
    clientNote: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Document
    await verifyRecord(ctx, 'documents', id);

    // Update Document
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

// Client Functions

export const clientBrowse = clientQuery({
  args: pageArgs,
  handler: async (ctx, args) => {
    if (!ctx.organization) return emptyPage;

    // Return Documents
    const documents = await getPage(ctx, 'documents', args, { scope: { organizationId: ctx.organization._id, clientVisible: true }, order: 'clientStarred_updated' });
    return await mapPage(documents, toClient);
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Document
    const document = await getClientRecord(ctx, 'documents', args.id);

    // Return Document
    return document && toClient(document);
  }
});

export const clientCreate = clientMutation({
  args: {},
  handler: async (ctx) => {
    // Create Document
    return await ctx.db.insert('documents', {
      name: 'Untitled Document',
      note: '',
      starred: false,
      updated: Date.now(),
      clientVisible: true,
      clientStarred: false,
      organizationId: ctx.organization._id
    });
  }
});

export const clientRemove = clientMutation({
  args: {
    id: v.id('documents')
  },
  handler: async (ctx, args) => {
    // Verify Document
    await verifyClientRecord(ctx, 'documents', args.id);

    // Remove Document
    await ctx.db.delete(args.id);
    await removeContent(ctx, args.id);
  }
});

export const clientUpdate = clientMutation({
  args: {
    id: v.id('documents'),
    name: v.optional(v.string()),
    clientNote: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Document
    await verifyClientRecord(ctx, 'documents', id);

    // Update Document
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

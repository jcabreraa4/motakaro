import { v } from 'convex/values';

import { adminMutation, adminQuery, clientMutation, clientQuery } from './functions';
import { emptyPage, getPage, mapPage, pageArgs } from './pages';
import { removeContent } from './prosemirror';
import { getClientRecord, getRecord, verifyClientRecord, verifyRecord } from './records';
import { type Document, type DocumentMetadata } from './schema';

// The Text Is Only Read in Its Page
function toMetadata(document: Document): DocumentMetadata {
  const metadata = { ...document, content: undefined }; // Undefined Fields Are Not Sent by Convex
  return metadata;
}

export const browse = adminQuery({
  args: {
    ...pageArgs,
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { organizationId, ...args }) => {
    // Return Documents
    const documents = await getPage(ctx, 'documents', args, { scope: { organizationId } });
    return await mapPage(documents, toMetadata);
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
      content: '',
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
    content: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean()),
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
    return await mapPage(documents, toMetadata);
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Document
    return await getClientRecord(ctx, 'documents', args.id);
  }
});

export const clientCreate = clientMutation({
  args: {},
  handler: async (ctx) => {
    // Create Document
    return await ctx.db.insert('documents', {
      name: 'Untitled Document',
      note: '',
      content: '',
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
    note: v.optional(v.string()),
    content: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Document
    await verifyClientRecord(ctx, 'documents', id);

    // Update Document
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

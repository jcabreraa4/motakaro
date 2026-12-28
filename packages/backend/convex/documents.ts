import { ConvexError, v } from 'convex/values';

import { query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization } from './auth';
import { mutation } from './functions';
import { emptyPage, getPage, mapPage, pageArgs } from './pages';
import { removeContent } from './prosemirror';
import { type Document, type DocumentMetadata } from './schema';

// The Text Is Only Read in Its Page
function toMetadata(document: Document): DocumentMetadata {
  const metadata = { ...document, content: undefined }; // Undefined Fields Are Not Sent by Convex
  return metadata;
}

export const browse = query({
  args: {
    ...pageArgs,
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { organizationId, ...args }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Documents
    const documents = await getPage(ctx, 'documents', args, { scope: { organizationId } });
    return await mapPage(documents, toMetadata);
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Document
    const id = ctx.db.normalizeId('documents', args.id);
    return id && (await ctx.db.get(id));
  }
});

export const create = mutation({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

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

export const remove = mutation({
  args: {
    id: v.id('documents')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Document
    const document = await ctx.db.get(args.id);
    if (!document) throw new ConvexError('Document not found');

    // Remove Document
    await ctx.db.delete(args.id);
    await removeContent(ctx, args.id);
  }
});

export const update = mutation({
  args: {
    id: v.id('documents'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    content: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Document
    const document = await ctx.db.get(args.id);
    if (!document) throw new ConvexError('Document not found');

    // Update Document
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.content !== undefined ? { content: args.content } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.clientVisible !== undefined ? { clientVisible: args.clientVisible } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      updated: Date.now()
    });
  }
});

// Client Functions

export const clientBrowse = query({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return emptyPage;

    // Return Documents
    const documents = await getPage(ctx, 'documents', args, { scope: { organizationId: organization._id, clientVisible: true }, order: 'clientStarred_updated' });
    return await mapPage(documents, toMetadata);
  }
});

export const clientGet = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Obtain Document
    const id = ctx.db.normalizeId('documents', args.id);
    const document = id && (await ctx.db.get(id));
    if (!document) return null;

    // Check Access
    if (document.organizationId !== organization._id || !document.clientVisible) return null;

    // Return Document
    return document;
  }
});

export const clientCreate = mutation({
  args: {},
  handler: async (ctx) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Create Document
    return await ctx.db.insert('documents', {
      name: 'Untitled Document',
      note: '',
      content: '',
      starred: false,
      updated: Date.now(),
      clientVisible: true,
      clientStarred: false,
      organizationId: organization._id
    });
  }
});

export const clientRemove = mutation({
  args: {
    id: v.id('documents')
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain Document
    const document = await ctx.db.get(args.id);
    if (!document) throw new ConvexError('Document not found');

    // Check Access
    if (document.organizationId !== organization._id || !document.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Remove Document
    await ctx.db.delete(args.id);
    await removeContent(ctx, args.id);
  }
});

export const clientUpdate = mutation({
  args: {
    id: v.id('documents'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    content: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain Document
    const document = await ctx.db.get(args.id);
    if (!document) throw new ConvexError('Document not found');

    // Check Access
    if (document.organizationId !== organization._id || !document.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Update Document
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.content !== undefined ? { content: args.content } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      updated: Date.now()
    });
  }
});

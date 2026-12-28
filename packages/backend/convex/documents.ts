import { type PaginationResult, paginationOptsValidator } from 'convex/server';
import { ConvexError, v } from 'convex/values';

import { mutation, query } from './_generated/server';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization } from './auth';
import { removeContent } from './prosemirror';
import { type Document, type DocumentMetadata, documentsSort } from './schema';
import { keepMatches, toSinglePage, toTerms, toWords } from './words';

// Starred Go First Without a Sort
const indexes = { _creationTime: 'by_organizationId', name: 'by_organizationId_words', updated: 'by_organizationId_updated' } as const;
const clientIndexes = { _creationTime: 'by_organizationId_clientVisible', name: 'by_organizationId_clientVisible_words', updated: 'by_organizationId_clientVisible_updated' } as const;

// The Text Is Only Read in Its Page
function toPage(result: PaginationResult<Document>): PaginationResult<DocumentMetadata> {
  return { ...result, page: result.page.map((document) => ({ ...document, content: undefined })) }; // Undefined Fields Are Not Sent by Convex
}

export const browse = query({
  args: {
    search: v.string(), // Words of the Name or the Id
    sort: v.optional(documentsSort), // Searches Go by Relevance
    organizationId: v.optional(v.id('organizations')),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Document
    const id = ctx.db.normalizeId('documents', args.search);
    if (id) {
      const document = await ctx.db.get(id);
      return toPage(toSinglePage(document && document.organizationId === args.organizationId ? document : null));
    }

    // Return Matches
    if (args.search) {
      const matches = await ctx.db
        .query('documents')
        .withSearchIndex('search_words', (q) => q.search('words', toTerms(args.search)).eq('organizationId', args.organizationId))
        .paginate(args.paginationOpts);
      return toPage(keepMatches(matches, args.search));
    }

    // Return Documents
    const documents = await ctx.db
      .query('documents')
      .withIndex(args.sort ? indexes[args.sort.id] : 'by_organizationId_starred_updated', (q) => q.eq('organizationId', args.organizationId))
      .order(args.sort?.desc === false ? 'asc' : 'desc')
      .paginate(args.paginationOpts);
    return toPage(documents);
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
      words: toWords('Untitled Document'),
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
      ...(args.name !== undefined ? { name: args.name, words: toWords(args.name) } : {}),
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
  args: {
    search: v.string(), // Words of the Name or the Id
    sort: v.optional(documentsSort), // Searches Go by Relevance
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return toPage(toSinglePage<Document>(null));

    // Return Document
    const id = ctx.db.normalizeId('documents', args.search);
    if (id) {
      const document = await ctx.db.get(id);
      return toPage(toSinglePage(document && document.organizationId === organization._id && document.clientVisible ? document : null));
    }

    // Return Matches
    if (args.search) {
      const matches = await ctx.db
        .query('documents')
        .withSearchIndex('search_words', (q) => q.search('words', toTerms(args.search)).eq('organizationId', organization._id).eq('clientVisible', true))
        .paginate(args.paginationOpts);
      return toPage(keepMatches(matches, args.search));
    }

    // Return Documents
    const documents = await ctx.db
      .query('documents')
      .withIndex(args.sort ? clientIndexes[args.sort.id] : 'by_organizationId_clientVisible_clientStarred_updated', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true))
      .order(args.sort?.desc === false ? 'asc' : 'desc')
      .paginate(args.paginationOpts);
    return toPage(documents);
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
      words: toWords('Untitled Document'),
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
      ...(args.name !== undefined ? { name: args.name, words: toWords(args.name) } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.content !== undefined ? { content: args.content } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      updated: Date.now()
    });
  }
});

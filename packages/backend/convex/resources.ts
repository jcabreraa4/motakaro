import { type PaginationResult, paginationOptsValidator } from 'convex/server';
import { ConvexError, v } from 'convex/values';

import type { Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, mutation, query } from './_generated/server';
import { verifyAdminAuth } from './auth';
import { obtainFileUrl } from './multimedia';
import { removeContent } from './prosemirror';
import type { Resource, ResourceMetadata } from './schema';
import { keepMatches, toSinglePage, toTerms, toWords } from './words';

function findSlug(ctx: QueryCtx | MutationCtx, slug: string) {
  return ctx.db
    .query('resources')
    .withIndex('by_slug', (q) => q.eq('slug', slug))
    .first();
}

// Address of the Page in the Landing, With a Number When Taken
async function createSlug(ctx: MutationCtx, text: string, id?: Id<'resources'>) {
  const base =
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Accents
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'untitled';

  let slug = base;
  for (let count = 2; ; count++) {
    const resource = await findSlug(ctx, slug);
    if (!resource || resource._id === id) return slug;
    slug = `${base}-${count}`;
  }
}

// The Text Is Only Read in Its Page
function toPage(result: PaginationResult<Resource>): PaginationResult<ResourceMetadata> {
  return { ...result, page: result.page.map((resource) => ({ ...resource, content: undefined })) }; // Undefined Fields Are Not Sent by Convex
}

// The Landing Is Public, so It Never Gets the Note
function obtainPublic({ _id, _creationTime, name, slug, thumbnail }: Doc<'resources'>) {
  return { _id, _creationTime, name, slug, thumbnail };
}

export const list = query({
  args: {
    search: v.string(), // Words of the Name or the Id
    published: v.optional(v.boolean()),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, { search, published, paginationOpts }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Resource
    const id = ctx.db.normalizeId('resources', search);
    if (id) {
      const resource = await ctx.db.get(id);
      const isMatch = resource && (published === undefined || resource.published === published);
      return toPage(toSinglePage(isMatch ? resource : null));
    }

    // Return Matches
    if (search) {
      const matches = await ctx.db
        .query('resources')
        .withSearchIndex('search_words', (q) => {
          const resources = q.search('words', toTerms(search));
          return published === undefined ? resources : resources.eq('published', published);
        })
        .paginate(paginationOpts);
      return toPage(keepMatches(matches, search));
    }

    // Return Resources
    const resources = ctx.db.query('resources');
    const sorted = published === undefined ? resources.withIndex('by_starred_updated') : resources.withIndex('by_published_starred_updated', (q) => q.eq('published', published));
    return toPage(await sorted.order('desc').paginate(paginationOpts));
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Resource
    const id = ctx.db.normalizeId('resources', args.id);
    return id && (await ctx.db.get(id));
  }
});

export const create = mutation({
  args: {
    name: v.string(),
    note: v.string(),
    slug: v.string(),
    thumbnail: v.string(),
    published: v.boolean(),
    starred: v.boolean()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Create Resource
    return await ctx.db.insert('resources', {
      name: args.name || 'Untitled Resource',
      words: toWords(args.name || 'Untitled Resource'),
      note: args.note,
      slug: await createSlug(ctx, args.slug || args.name),
      content: '',
      thumbnail: args.thumbnail,
      published: args.published,
      starred: args.starred,
      updated: Date.now()
    });
  }
});

export const remove = mutation({
  args: {
    id: v.id('resources')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Resource
    const resource = await ctx.db.get(args.id);
    if (!resource) throw new ConvexError('Resource not found');

    // Remove Resource
    await removeContent(ctx, args.id);
    await ctx.db.delete(args.id);
  }
});

export const update = mutation({
  args: {
    id: v.id('resources'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    slug: v.optional(v.string()),
    thumbnail: v.optional(v.string()),
    published: v.optional(v.boolean()),
    starred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Resource
    const resource = await ctx.db.get(args.id);
    if (!resource) throw new ConvexError('Resource not found');

    // Update Resource
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name, words: toWords(args.name) } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.slug !== undefined ? { slug: await createSlug(ctx, args.slug || args.name || resource.name, args.id) } : {}),
      ...(args.thumbnail !== undefined ? { thumbnail: args.thumbnail } : {}),
      ...(args.published !== undefined ? { published: args.published } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      updated: Date.now()
    });
  }
});

// Public Functions for the Landing

export const browse = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Published
    const resources = await ctx.db
      .query('resources')
      .withIndex('by_published', (q) => q.eq('published', true))
      .order('desc')
      .collect();

    // Return Resources
    return resources.map(obtainPublic);
  }
});

export const read = query({
  args: {
    slug: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Resource
    const resource = await findSlug(ctx, args.slug);
    if (!resource?.published) return null;

    // Return Resource
    return { ...obtainPublic(resource), content: resource.content };
  }
});

// Url of an Image Inside a Published Resource
export const open = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain File
    const id = ctx.db.normalizeId('multimedia', args.id);
    const file = id && (await ctx.db.get(id));
    if (!file) return null;

    // Obtain Places Where It Is Used
    const attachments = await ctx.db
      .query('attachments')
      .withIndex('by_multimediaId_target', (q) => q.eq('multimediaId', file._id))
      .collect();
    const targets = attachments.flatMap(({ target }) => (target === 'library' ? [] : target));
    const records = await Promise.all(targets.map((target) => ctx.db.get(target)));

    // Return Url
    const published = records.some((record) => record && 'published' in record && record.published);
    return published ? await obtainFileUrl(file) : null;
  }
});

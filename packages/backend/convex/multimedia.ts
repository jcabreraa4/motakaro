import { CopyObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { R2 } from '@convex-dev/r2';
import { type PaginationResult, paginationOptsValidator } from 'convex/server';
import { ConvexError, v } from 'convex/values';

import { extractType } from '@workspace/render/utils/extract-type';

import { api, internal } from './_generated/api';
import type { DataModel, Doc, Id } from './_generated/dataModel';
import { type ActionCtx, type MutationCtx, type QueryCtx, action, internalAction, internalMutation, mutation, query } from './_generated/server';
import { canOpenFile, canOpenTarget } from './access';
import { attachFile, detachFile, getAttachment } from './attachments';
import { getClientOrganization, verifyAdminAuth, verifyClientOrganization, verifyIdentity } from './auth';
import { buckets } from './buckets';
import { env } from './env';
import { attachmentsTarget, multimediaBucket, multimediaKind } from './schema';
import { getUploadError } from './uploads';
import { keepMatches, toSinglePage, toTerms, toWords } from './words';

// Upload Keys

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Client keys are issued as `<organizationId>/<uuid>`, admin keys as `<uuid>`
async function obtainKeyPrefix(ctx: QueryCtx | MutationCtx) {
  // Verify Identity
  const { issuer } = await verifyIdentity(ctx);

  // Filter Clients
  if (issuer === 'admins') return null;

  // Verify Organization
  const organization = await verifyClientOrganization(ctx);

  // Return Prefix
  return `${organization._id}/`;
}

async function verifyKeyAccess(ctx: QueryCtx | MutationCtx, key: string) {
  // Obtain Prefix
  const prefix = await obtainKeyPrefix(ctx);
  if (prefix === null) return;

  // Check Ownership
  if (!key.startsWith(prefix) || !uuidPattern.test(key.slice(prefix.length))) {
    throw new ConvexError('Unauthorized');
  }
}

async function verifyKeyUnused(ctx: QueryCtx | MutationCtx, key: string) {
  // Obtain File
  const file = await ctx.db
    .query('multimedia')
    .withIndex('by_key', (q) => q.eq('key', key))
    .first();
  if (file) throw new ConvexError('File already exists');
}

function createUploadUrl(bucket: R2) {
  return mutation({
    args: {},
    handler: async (ctx) => {
      // Obtain Prefix
      const prefix = await obtainKeyPrefix(ctx);

      // Return Upload Url
      return await bucket.generateUploadUrl(`${prefix ?? ''}${crypto.randomUUID()}`);
    }
  });
}

function verifyUploadLimits(file: { name: string; type: string; size: number }) {
  const error = getUploadError(file);
  if (error) throw new ConvexError(error);
}

// File Urls

const urlWindow = 12 * 60 * 60;

// Signed from the start of the current window, so queries that run again return the same url
// and do not reload a playing video. Every url is valid for at least one more window
export async function obtainFileUrl(file: Doc<'multimedia'>) {
  // Return Public Url
  if (file.bucket === 'public') return `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;

  // Return Private Url
  const signingDate = new Date(Math.floor(Date.now() / (urlWindow * 1000)) * urlWindow * 1000);
  const command = new GetObjectCommand({ Bucket: buckets.private.config.bucket, Key: file.key });
  return await getSignedUrl(buckets.private.client, command, { signingDate, expiresIn: urlWindow * 2 });
}

// Signed for both buckets, since browsers only download files from other origins when the response asks for it
async function obtainDownloadUrl(file: Doc<'multimedia'>) {
  const bucket = buckets[file.bucket];
  const name = encodeURIComponent(file.name || 'Untitled File').replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  const command = new GetObjectCommand({ Bucket: bucket.config.bucket, Key: file.key, ResponseContentDisposition: `attachment; filename*=UTF-8''${name}` });
  return await getSignedUrl(bucket.client, command, { expiresIn: 60 * 60 });
}

// Signed and Fetched, Since the S3 Client Can Not Read Xml Responses in Convex
async function copyObject(source: R2, target: R2, key: string) {
  const copySource = `${source.config.bucket}/${key}`;
  const command = new CopyObjectCommand({ Bucket: target.config.bucket, Key: key, CopySource: copySource });
  const url = await getSignedUrl(target.client, command, { unhoistableHeaders: new Set(['x-amz-copy-source']) });
  const response = await fetch(url, { method: 'PUT', headers: { 'x-amz-copy-source': copySource } });

  // Copies Can Also Fail With a Successful Status
  const body = await response.text();
  if (!response.ok || !body.includes('<CopyObjectResult')) throw new ConvexError('File not copied');
}

// Copies the File to the Other Bucket Before Removing It From the Current One
async function moveFile(ctx: ActionCtx, id: Id<'multimedia'>, key: string, bucket: Doc<'multimedia'>['bucket']) {
  const source = bucket === 'private' ? buckets.public : buckets.private;
  await copyObject(source, buckets[bucket], key);
  await buckets[bucket].syncMetadata(ctx, key);
  await ctx.runMutation(internal.multimedia.internalMove, { id, bucket });
}

// Library Files

async function removeFromLibrary(ctx: MutationCtx, id: Id<'multimedia'>) {
  // Detach File
  await detachFile(ctx, id, 'library');

  // Check Other Attachments
  const file = await ctx.db.get(id);
  if (!file) return;

  // Close Public and Client Access
  await ctx.db.patch(id, { clientVisible: false });
  if (file.bucket === 'public') await ctx.scheduler.runAfter(0, internal.multimedia.internalHide, { id, key: file.key });
}

async function filterLibrary(ctx: QueryCtx, files: Doc<'multimedia'>[]) {
  const attachments = await Promise.all(files.map((file) => getAttachment(ctx, file._id, 'library')));
  return files.filter((_, index) => attachments[index]);
}

async function toPage(result: PaginationResult<Doc<'multimedia'>>) {
  return { ...result, page: await Promise.all(result.page.map(async (file) => ({ ...file, url: await obtainFileUrl(file) }))) };
}

export const browse = query({
  args: {
    search: v.string(), // Words of the Name or the Id
    kind: v.optional(multimediaKind),
    organizationId: v.optional(v.id('organizations')),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, { search, kind, organizationId, paginationOpts }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return File
    const id = ctx.db.normalizeId('multimedia', search);
    if (id) {
      const file = await ctx.db.get(id);
      const isMatch = file && file.organizationId === organizationId && (!kind || file.kind === kind) && (await getAttachment(ctx, id, 'library'));
      return await toPage(toSinglePage(isMatch ? file : null));
    }

    // Return Matches
    if (search) {
      const matches = await ctx.db
        .query('multimedia')
        .withSearchIndex('search_words', (q) => {
          const files = q.search('words', toTerms(search)).eq('organizationId', organizationId);
          return kind ? files.eq('kind', kind) : files;
        })
        .paginate(paginationOpts);
      const { page, ...rest } = keepMatches(matches, search);
      return await toPage({ ...rest, page: await filterLibrary(ctx, page) });
    }

    // Return Multimedia
    const files = ctx.db.query('multimedia');
    const sorted = kind ? files.withIndex('by_organizationId_kind_starred_updated', (q) => q.eq('organizationId', organizationId).eq('kind', kind)) : files.withIndex('by_organizationId_starred_updated', (q) => q.eq('organizationId', organizationId));
    const { page, ...rest } = await sorted.order('desc').paginate(paginationOpts);
    return await toPage({ ...rest, page: await filterLibrary(ctx, page) });
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain File
    const id = ctx.db.normalizeId('multimedia', args.id);
    const file = id && (await ctx.db.get(id));
    if (!file || !(await canOpenFile(ctx, file))) return null;

    // Obtain Url
    const url = await obtainFileUrl(file);
    if (!url) return null;

    // Return File
    return { ...file, url };
  }
});

export const create = mutation({
  args: {
    name: v.string(),
    key: v.string(),
    bucket: multimediaBucket,
    type: v.string(),
    size: v.number(),
    target: v.optional(attachmentsTarget), // Library by Default
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Verify Target
    const target = args.target ?? 'library';
    if (!(await canOpenTarget(ctx, target, null))) throw new ConvexError('Unauthorized');

    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyUnused(ctx, args.key);

    // Create File
    const id = await ctx.db.insert('multimedia', {
      name: args.name,
      words: toWords(args.name),
      note: '',
      key: args.key,
      bucket: args.bucket,
      type: args.type,
      kind: extractType(args.type),
      size: args.size,
      starred: false,
      updated: Date.now(),
      clientVisible: false,
      clientStarred: false,
      organizationId: args.organizationId
    });
    await attachFile(ctx, id, target);
    return id;
  }
});

export const remove = mutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Remove File
    await removeFromLibrary(ctx, args.id);
  }
});

export const update = mutation({
  args: {
    id: v.id('multimedia'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Update File
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name, words: toWords(args.name) } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.clientVisible !== undefined ? { clientVisible: args.clientVisible } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      updated: Date.now()
    });
  }
});

// Returns If the File Was Not in the Library Yet
export const save = mutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file || !(await canOpenFile(ctx, file))) throw new ConvexError('File not found');

    // Check Library
    if (await getAttachment(ctx, args.id, 'library')) return false;

    // Save File
    await attachFile(ctx, args.id, 'library');
    return true;
  }
});

export const move = action({
  args: {
    id: v.id('multimedia'),
    bucket: multimediaBucket
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain File
    const file: Doc<'multimedia'> | null = await ctx.runQuery(api.multimedia.get, { id: args.id });
    if (!file) throw new ConvexError('File not found');
    if (file.bucket === args.bucket) return;

    // Move File
    await moveFile(ctx, file._id, file.key, args.bucket);
  }
});

// A mutation, so the url is never served from the query cache
export const download = mutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file || !(await canOpenFile(ctx, file))) throw new ConvexError('File not found');

    // Return Url
    return await obtainDownloadUrl(file);
  }
});

// Client Functions

// Files Out of the Library Are Not Visible
export const clientBrowse = query({
  args: {
    search: v.string(), // Words of the Name or the Id
    kind: v.optional(multimediaKind),
    paginationOpts: paginationOptsValidator
  },
  handler: async (ctx, { search, kind, paginationOpts }) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return await toPage(toSinglePage<Doc<'multimedia'>>(null));

    // Return File
    const id = ctx.db.normalizeId('multimedia', search);
    if (id) {
      const file = await ctx.db.get(id);
      const isMatch = file && file.organizationId === organization._id && file.clientVisible && (!kind || file.kind === kind);
      return await toPage(toSinglePage(isMatch ? file : null));
    }

    // Return Matches
    if (search) {
      const matches = await ctx.db
        .query('multimedia')
        .withSearchIndex('search_words', (q) => {
          const files = q.search('words', toTerms(search)).eq('organizationId', organization._id).eq('clientVisible', true);
          return kind ? files.eq('kind', kind) : files;
        })
        .paginate(paginationOpts);
      return await toPage(keepMatches(matches, search));
    }

    // Return Multimedia
    const files = ctx.db.query('multimedia');
    const visible = kind ? files.withIndex('by_organizationId_clientVisible_kind_clientStarred_updated', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true).eq('kind', kind)) : files.withIndex('by_organizationId_clientVisible_clientStarred_updated', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true));
    return await toPage(await visible.order('desc').paginate(paginationOpts));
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

    // Obtain File
    const id = ctx.db.normalizeId('multimedia', args.id);
    const file = id && (await ctx.db.get(id));
    if (!file) return null;

    // Check Access
    if (file.organizationId !== organization._id || !file.clientVisible) return null;

    // Obtain Url
    const url = await obtainFileUrl(file);
    if (!url) return null;

    // Return File
    return { ...file, url };
  }
});

// Url of a File in the Library or in a Document
export const clientOpen = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await getClientOrganization(ctx);
    if (!organization) return null;

    // Obtain File
    const id = ctx.db.normalizeId('multimedia', args.id);
    const file = id && (await ctx.db.get(id));
    if (!file || !(await canOpenFile(ctx, file))) return null;

    // Return Url
    return await obtainFileUrl(file);
  }
});

export const clientCreate = mutation({
  args: {
    name: v.string(),
    key: v.string(),
    bucket: multimediaBucket,
    type: v.string(),
    size: v.number()
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyAccess(ctx, args.key);
    await verifyKeyUnused(ctx, args.key);

    // Create File
    const id = await ctx.db.insert('multimedia', {
      name: args.name,
      words: toWords(args.name),
      note: '',
      key: args.key,
      bucket: args.bucket,
      type: args.type,
      kind: extractType(args.type),
      size: args.size,
      starred: false,
      updated: Date.now(),
      clientVisible: true,
      clientStarred: false,
      organizationId: organization._id
    });
    await attachFile(ctx, id, 'library');
    return id;
  }
});

export const clientRemove = mutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Check Access
    if (file.organizationId !== organization._id || !file.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Remove File
    await removeFromLibrary(ctx, args.id);
  }
});

export const clientUpdate = mutation({
  args: {
    id: v.id('multimedia'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Check Access
    if (file.organizationId !== organization._id || !file.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Update File
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name, words: toWords(args.name) } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      updated: Date.now()
    });
  }
});

// A mutation, so the url is never served from the query cache
export const clientDownload = mutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify Organization
    const organization = await verifyClientOrganization(ctx);

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Check Access
    if (file.organizationId !== organization._id || !file.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Return Url
    return await obtainDownloadUrl(file);
  }
});

// Internal Mutations

export const internalMove = internalMutation({
  args: {
    id: v.id('multimedia'),
    bucket: multimediaBucket
  },
  handler: async (ctx, args) => {
    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');
    if (file.bucket === args.bucket) return; // If already moved, race condition

    // Update File
    await ctx.db.patch(args.id, { bucket: args.bucket, updated: Date.now() });

    // Remove Original
    await buckets[file.bucket].deleteObject(ctx, file.key);
  }
});

// Internal Actions

export const internalHide = internalAction({
  args: {
    id: v.id('multimedia'),
    key: v.string()
  },
  handler: async (ctx, args) => {
    await moveFile(ctx, args.id, args.key, 'private');
  }
});

// Shared Functions

export const sharedPublicUpload = createUploadUrl(buckets.public);

export const { syncMetadata: sharedPublicSync } = buckets.public.clientApi<DataModel>({
  onUpload: async (ctx, _bucket, key) => {
    await verifyKeyAccess(ctx, key);
  }
});

export const sharedPrivateUpload = createUploadUrl(buckets.private);

export const { syncMetadata: sharedPrivateSync } = buckets.private.clientApi<DataModel>({
  onUpload: async (ctx, _bucket, key) => {
    await verifyKeyAccess(ctx, key);
  }
});

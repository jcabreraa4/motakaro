import { ActionRetrier } from '@convex-dev/action-retrier';
import type { R2 } from '@convex-dev/r2';
import { ConvexError, v } from 'convex/values';

import { api, components, internal } from './_generated/api';
import type { DataModel, Doc, Id } from './_generated/dataModel';
import { type ActionCtx, type MutationCtx, type QueryCtx, internalAction } from './_generated/server';
import { attachFile, detachFile, getAttachment } from './attachments';
import { adminAction, adminMutation, adminQuery, clientMutation, clientQuery, internalMutation, mutation } from './functions';
import { type MediaFile, multimediaBucket, multimediaKind } from './schema';
import { buckets, copyObject, obtainDownloadUrl, obtainFileUrl } from './services/buckets';
import { canOpenFile, canOpenTarget, obtainKeyPrefix, verifyKeyAccess, verifyOwner } from './utils/access';
import { emptyPage, getPage, mapPage, pageArgs } from './utils/pages';
import { getClientRecord, getRecord, pickFields, verifyClientRecord, verifyRecord } from './utils/records';
import { getUploadError } from './utils/uploads';

// Longer Each Time
const retrier = new ActionRetrier(components.actionRetrier, { initialBackoffMs: 10_000, base: 4 });

// Upload Files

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

// Library Files

// Copy Before Removing
async function moveFile(ctx: ActionCtx, id: Id<'multimedia'>, key: string, bucket: Doc<'multimedia'>['bucket']) {
  const source = bucket === 'private' ? buckets.public : buckets.private;
  await copyObject(source, buckets[bucket], key);
  await buckets[bucket].syncMetadata(ctx, key);
  await ctx.runMutation(internal.multimedia.internalMove, { id, bucket });
}

async function removeFromLibrary(ctx: MutationCtx, id: Id<'multimedia'>) {
  // Detach File
  await detachFile(ctx, id, 'library');

  // Check Other Attachments
  const file = await ctx.db.get(id);
  if (!file) return;

  // Close Client Access
  await ctx.db.patch(id, { clientVisible: false });
  if (file.bucket === 'public') await retrier.run(ctx, internal.multimedia.internalHide, { id, key: file.key });
}

async function toMediaFile(file: Doc<'multimedia'>): Promise<MediaFile> {
  return { ...file, url: await obtainFileUrl(file) };
}

// Fields for Clients
async function toClient(file: Doc<'multimedia'>) {
  return pickFields(await toMediaFile(file), ['_id', '_creationTime', 'name', 'clientNote', 'bucket', 'type', 'size', 'url', 'clientStarred', 'updated']);
}

export type ClientMediaFile = Awaited<ReturnType<typeof toClient>>;

export const browse = adminQuery({
  args: {
    ...pageArgs,
    kind: v.optional(multimediaKind),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { kind, organizationId, ...args }) => {
    // Return Multimedia
    const files = await getPage(ctx, 'multimedia', args, { scope: { organizationId }, filter: { kind, library: true } });
    return await mapPage(files, toMediaFile);
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain File
    const file = await getRecord(ctx, 'multimedia', args.id);
    if (!file || !(await canOpenFile(ctx, file))) return null;

    // Return File
    return await toMediaFile(file);
  }
});

export const create = adminMutation({
  args: {
    name: v.string(),
    key: v.string(),
    bucket: multimediaBucket,
    type: v.string(),
    size: v.number(),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyUnused(ctx, args.key);

    // Create File
    const id = await ctx.db.insert('multimedia', {
      name: args.name,
      note: '',
      key: args.key,
      bucket: args.bucket,
      type: args.type,
      size: args.size,
      starred: false,
      updated: Date.now(),
      clientVisible: false,
      clientStarred: false,
      organizationId: args.organizationId
    });
    await attachFile(ctx, id, 'library');
    return id;
  }
});

export const remove = adminMutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify File
    await verifyRecord(ctx, 'multimedia', args.id);

    // Remove File
    await removeFromLibrary(ctx, args.id);
  }
});

export const update = adminMutation({
  args: {
    id: v.id('multimedia'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean()),
    clientNote: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify File
    await verifyRecord(ctx, 'multimedia', id);

    // Update File
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

// True When Added
export const save = adminMutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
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

export const move = adminAction({
  args: {
    id: v.id('multimedia'),
    bucket: multimediaBucket
  },
  handler: async (ctx, args) => {
    // Obtain File
    const file: Doc<'multimedia'> | null = await ctx.runQuery(api.multimedia.get, { id: args.id });
    if (!file) throw new ConvexError('File not found');
    if (file.bucket === args.bucket) return;

    // Move File
    await moveFile(ctx, file._id, file.key, args.bucket);
  }
});

// Mutation to Avoid Cache
export const download = adminMutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file || !(await canOpenFile(ctx, file))) throw new ConvexError('File not found');

    // Return Url
    return await obtainDownloadUrl(file);
  }
});

// Client Functions

export const clientBrowse = clientQuery({
  args: {
    ...pageArgs,
    kind: v.optional(multimediaKind)
  },
  handler: async (ctx, { kind, ...args }) => {
    if (!ctx.organization) return emptyPage;

    // Return Multimedia
    const files = await getPage(ctx, 'multimedia', args, { scope: { organizationId: ctx.organization._id, clientVisible: true }, filter: { kind }, order: 'clientStarred_updated' });
    return await mapPage(files, toClient);
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain File
    const file = await getClientRecord(ctx, 'multimedia', args.id);

    // Return File
    return file && (await toClient(file));
  }
});

// Library or Document File
export const clientOpen = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    if (!ctx.organization) return null;

    // Obtain File
    const file = await getRecord(ctx, 'multimedia', args.id);
    if (!file || !(await canOpenFile(ctx, file))) return null;

    // Return Url
    return await obtainFileUrl(file);
  }
});

export const clientCreate = clientMutation({
  args: {
    name: v.string(),
    key: v.string(),
    bucket: multimediaBucket,
    type: v.string(),
    size: v.number()
  },
  handler: async (ctx, args) => {
    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyAccess(ctx, args.key);
    await verifyKeyUnused(ctx, args.key);

    // Create File
    const id = await ctx.db.insert('multimedia', {
      name: args.name,
      note: '',
      key: args.key,
      bucket: args.bucket,
      type: args.type,
      size: args.size,
      starred: false,
      updated: Date.now(),
      clientVisible: true,
      clientStarred: false,
      organizationId: ctx.organization._id
    });
    await attachFile(ctx, id, 'library');
    return id;
  }
});

export const clientRemove = clientMutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify File
    await verifyClientRecord(ctx, 'multimedia', args.id);

    // Remove File
    await removeFromLibrary(ctx, args.id);
  }
});

export const clientUpdate = clientMutation({
  args: {
    id: v.id('multimedia'),
    name: v.optional(v.string()),
    clientNote: v.optional(v.string()),
    clientStarred: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify File
    await verifyClientRecord(ctx, 'multimedia', id);

    // Update File
    await ctx.db.patch(id, { ...args, updated: Date.now() });
  }
});

// Mutation to Avoid Cache
export const clientDownload = clientMutation({
  args: {
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Obtain File
    const file = await verifyClientRecord(ctx, 'multimedia', args.id);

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
    const file = await verifyRecord(ctx, 'multimedia', args.id);
    if (file.bucket === args.bucket) return; // Already Moved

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

// Sent or Generated in It
export const sharedAttach = mutation({
  args: {
    thread: v.id('threads'),
    name: v.string(),
    key: v.string(),
    type: v.string(),
    size: v.number()
  },
  handler: async (ctx, { thread, ...args }) => {
    // Verify Identity
    await verifyOwner(ctx);

    // Verify Thread
    if (!(await canOpenTarget(ctx, thread, null))) throw new ConvexError('Unauthorized');

    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyAccess(ctx, args.key);
    await verifyKeyUnused(ctx, args.key);

    // Create File
    const id = await ctx.db.insert('multimedia', { ...args, note: '', bucket: 'private', starred: false, updated: Date.now(), clientVisible: false, clientStarred: false });
    await attachFile(ctx, id, thread);
    return id;
  }
});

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

import { CopyObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { R2 } from '@convex-dev/r2';
import { ConvexError, v } from 'convex/values';

import { api, components, internal } from './_generated/api';
import type { DataModel, Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, action, internalMutation, mutation, query } from './_generated/server';
import { getClientAuth, verifyAdminAuth, verifyClientAuth, verifyIdentity } from './auth';
import { env } from './env';
import { multimediaBucket } from './schema';
import { getUploadError } from './uploads';

const publicBucket = new R2(components.r2, {
  accessKeyId: env.R2_ACCESS_KEY_ID!,
  secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
  endpoint: env.R2_ENDPOINT!,
  bucket: env.R2_PUBLIC_BUCKET!
});

const privateBucket = new R2(components.r2, {
  accessKeyId: env.R2_ACCESS_KEY_ID!,
  secretAccessKey: env.R2_SECRET_ACCESS_KEY!,
  endpoint: env.R2_ENDPOINT!,
  bucket: env.R2_PRIVATE_BUCKET!
});

// Upload Keys

const uuidPattern = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Client keys are issued as `<organizationId>/<uuid>`, admin keys as `<uuid>`
async function obtainKeyPrefix(ctx: QueryCtx | MutationCtx) {
  // Verify Identity
  const { identity, issuer } = await verifyIdentity(ctx);

  // Filter Clients
  if (issuer === 'admins') return null;

  // Obtain Organization
  const clerkId = identity.org_id as string;
  if (!clerkId) throw new ConvexError('Organization not found');

  const organization = await ctx.db
    .query('organizations')
    .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
    .first();
  if (!organization) throw new ConvexError('Organization not found');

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
async function obtainFileUrl(file: Doc<'multimedia'>) {
  // Return Public Url
  if (file.bucket === 'public') return `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;

  // Return Private Url
  const signingDate = new Date(Math.floor(Date.now() / (urlWindow * 1000)) * urlWindow * 1000);
  const command = new GetObjectCommand({ Bucket: privateBucket.config.bucket, Key: file.key });
  return await getSignedUrl(privateBucket.client, command, { signingDate, expiresIn: urlWindow * 2 });
}

// Signed for both buckets, since browsers only download files from other origins when the response asks for it
async function obtainDownloadUrl(file: Doc<'multimedia'>) {
  const bucket = file.bucket === 'private' ? privateBucket : publicBucket;
  const name = encodeURIComponent(file.name || 'Untitled File').replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  const command = new GetObjectCommand({ Bucket: bucket.config.bucket, Key: file.key, ResponseContentDisposition: `attachment; filename*=UTF-8''${name}` });
  return await getSignedUrl(bucket.client, command, { expiresIn: 60 * 60 });
}

// Signed and Fetched, Since the S3 Client Can Not Read Xml Responses in Convex
async function copyFile(source: R2, target: R2, key: string) {
  const copySource = `${source.config.bucket}/${key}`;
  const command = new CopyObjectCommand({ Bucket: target.config.bucket, Key: key, CopySource: copySource });
  const url = await getSignedUrl(target.client, command, { unhoistableHeaders: new Set(['x-amz-copy-source']) });
  const response = await fetch(url, { method: 'PUT', headers: { 'x-amz-copy-source': copySource } });

  // Copies Can Also Fail With a Successful Status
  const body = await response.text();
  if (!response.ok || !body.includes('<CopyObjectResult')) throw new ConvexError('File not copied');
}

export const list = query({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Multimedia
    const multimedia = await ctx.db
      .query('multimedia')
      .withIndex('by_organizationId_updated', (q) => q.eq('organizationId', args.organizationId))
      .order('desc')
      .collect();

    // Return Multimedia
    return await Promise.all(
      multimedia.map(async (file) => {
        // Obtain Url
        const url = await obtainFileUrl(file);

        // Return File
        return { ...file, url };
      })
    );
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    try {
      // Obtain File
      const file = await ctx.db.get(args.id as Id<'multimedia'>);
      if (!file) return null;

      // Obtain Url
      const url = await obtainFileUrl(file);
      if (!url) return null;

      // Return File
      return { ...file, url };
    } catch {
      return null;
    }
  }
});

export const create = mutation({
  args: {
    name: v.string(),
    key: v.string(),
    bucket: multimediaBucket,
    type: v.string(),
    size: v.number(),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyUnused(ctx, args.key);

    // Create File
    return await ctx.db.insert('multimedia', {
      name: args.name ?? 'Untitled File',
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
    await ctx.db.delete(args.id);
    if (file.bucket === 'private') {
      await privateBucket.deleteObject(ctx, file.key);
    } else {
      await publicBucket.deleteObject(ctx, file.key);
    }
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
      ...(args.name !== undefined ? { name: args.name } : {}),
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.clientVisible !== undefined ? { clientVisible: args.clientVisible } : {}),
      ...(args.clientStarred !== undefined ? { clientStarred: args.clientStarred } : {}),
      updated: Date.now()
    });
  }
});

// Copies the File to the Other Bucket Before Removing It From the Current One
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

    // Copy File
    const source = file.bucket === 'private' ? privateBucket : publicBucket;
    const target = args.bucket === 'private' ? privateBucket : publicBucket;
    await copyFile(source, target, file.key);
    await target.syncMetadata(ctx, file.key);

    // Update File
    await ctx.runMutation(internal.multimedia.internalMove, args);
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
    if (!file) throw new ConvexError('File not found');

    // Return Url
    return await obtainDownloadUrl(file);
  }
});

// Client Functions

export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain Multimedia
    const multimedia = await ctx.db
      .query('multimedia')
      .withIndex('by_organizationId_clientVisible', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true))
      .order('desc')
      .collect();

    // Return Multimedia
    return await Promise.all(
      multimedia.map(async (file) => {
        // Obtain Url
        const url = await obtainFileUrl(file);

        // Return File
        return { ...file, url };
      })
    );
  }
});

export const clientGet = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    try {
      // Obtain File
      const file = await ctx.db.get(args.id as Id<'multimedia'>);
      if (!file) return null;

      // Check Access
      if (file.organizationId !== organization._id || !file.clientVisible) return null;

      // Obtain Url
      const url = await obtainFileUrl(file);
      if (!url) return null;

      // Return File
      return { ...file, url };
    } catch {
      return null;
    }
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
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Verify Limits
    verifyUploadLimits(args);

    // Verify Key
    await verifyKeyAccess(ctx, args.key);
    await verifyKeyUnused(ctx, args.key);

    // Create File
    return await ctx.db.insert('multimedia', {
      name: args.name ?? 'Untitled File',
      note: '',
      key: args.key,
      bucket: args.bucket,
      type: args.type,
      size: args.size,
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
    id: v.id('multimedia')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Check Access
    if (file.organizationId !== organization._id || !file.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Remove File
    await ctx.db.delete(args.id);
    if (file.bucket === 'private') {
      await privateBucket.deleteObject(ctx, file.key);
    } else {
      await publicBucket.deleteObject(ctx, file.key);
    }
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
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain File
    const file = await ctx.db.get(args.id);
    if (!file) throw new ConvexError('File not found');

    // Check Access
    if (file.organizationId !== organization._id || !file.clientVisible) {
      throw new ConvexError('Unauthorized');
    }

    // Update File
    await ctx.db.patch(args.id, {
      ...(args.name !== undefined ? { name: args.name } : {}),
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
    // Verify Identity
    const identity = await verifyClientAuth(ctx);

    // Obtain Organization
    const clerkId = identity.org_id as string;
    if (!clerkId) throw new ConvexError('Organization not found');

    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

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
    const source = file.bucket === 'private' ? privateBucket : publicBucket;
    await source.deleteObject(ctx, file.key);
  }
});

// Shared Functions

export const sharedPublicUpload = createUploadUrl(publicBucket);

export const { syncMetadata: sharedPublicSync } = publicBucket.clientApi<DataModel>({
  onUpload: async (ctx, _bucket, key) => {
    await verifyKeyAccess(ctx, key);
  }
});

export const sharedPrivateUpload = createUploadUrl(privateBucket);

export const { syncMetadata: sharedPrivateSync } = privateBucket.clientApi<DataModel>({
  onUpload: async (ctx, _bucket, key) => {
    await verifyKeyAccess(ctx, key);
  }
});

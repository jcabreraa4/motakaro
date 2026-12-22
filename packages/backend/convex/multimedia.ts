import { R2 } from '@convex-dev/r2';
import { ConvexError, v } from 'convex/values';

import { components } from './_generated/api';
import type { DataModel, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, mutation, query } from './_generated/server';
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

function verifyUploadLimits(file: { type: string; size: number }) {
  const error = getUploadError(file);
  if (error) throw new ConvexError(error);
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
        const url = file.bucket === 'private' ? await privateBucket.getUrl(file.key) : `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;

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
      const url = file.bucket === 'private' ? await privateBucket.getUrl(file.key) : `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;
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
        const url = file.bucket === 'private' ? await privateBucket.getUrl(file.key) : `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;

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
      const url = file.bucket === 'private' ? await privateBucket.getUrl(file.key) : `https://${env.R2_PUBLIC_DOMAIN}/${file.key}`;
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

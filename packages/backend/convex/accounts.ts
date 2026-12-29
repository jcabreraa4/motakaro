import { ConvexError, v } from 'convex/values';

import { api, internal } from './_generated/api';
import { env, internalQuery } from './_generated/server';
import { getAccess, internalMutation, sharedAction, sharedQuery } from './functions';
import { type Account, accountsPlatform } from './schema';
import { zernio } from './services/zernio';
import { createNotification } from './utils/notifier';
import { getSharedRecord, verifyRecord } from './utils/records';

// One Profile per Organization
const motakaro = `motakaro-${env.CONVEX_SITE_URL}`;

export const list = sharedQuery({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { organizationId }) => {
    // Return Accounts
    return await ctx.db
      .query('accounts')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', ctx.organization?._id ?? organizationId))
      .collect();
  }
});

export const get = sharedQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Account
    return await getSharedRecord(ctx, 'accounts', args.id);
  }
});

// Return Sign In Page
export const connect = sharedAction({
  args: {
    platform: accountsPlatform,
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { platform, organizationId }): Promise<string | null> => {
    // Obtain Profile
    const owner: { name: string; externalId: string } = await ctx.runQuery(internal.accounts.internalOwner, { organizationId });
    const { data } = await zernio.profiles.listProfiles({ query: { externalId: owner.externalId } });
    const profile = data[0] ?? (await zernio.profiles.createProfile({ body: owner }));

    // Create Connection
    const { authUrl } = await zernio.connections.createConnection({
      body: { platform, profileId: profile.id, scopes: ['posting', 'analytics', 'comments'], welcome: true, brandName: 'Motakaro' }
    });
    return authUrl ?? null; // Null When Connected
  }
});

export const remove = sharedAction({
  args: {
    id: v.id('accounts')
  },
  handler: async (ctx, args) => {
    // Obtain Account
    const account: Account | null = await ctx.runQuery(api.accounts.get, args);
    if (!account) throw new ConvexError('Account not found');

    // Remove Account
    await zernio.accounts.deleteAccount({ path: { accountId: account.zernioId } });
    await ctx.runMutation(internal.accounts.internalRemove, args);
  }
});

// Internal Queries

export const internalOwner = internalQuery({
  args: {
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const { organization: own } = await getAccess(ctx);
    const organization = own ?? (args.organizationId && (await verifyRecord(ctx, 'organizations', args.organizationId)));

    // Return Owner
    return organization ? { name: `${organization.slug}-${organization._id}`, externalId: organization._id } : { name: motakaro, externalId: motakaro };
  }
});

// Internal Mutations

export const internalUpsert = internalMutation({
  args: {
    zernioId: v.string(),
    platform: accountsPlatform,
    name: v.string(),
    username: v.string(),
    avatar: v.string(),
    owner: v.string() // Organization or Motakaro
  },
  handler: async (ctx, { owner, ...args }) => {
    // Obtain Organization
    const id = ctx.db.normalizeId('organizations', owner);
    const organization = id && (await ctx.db.get(id));
    if (!organization && owner !== motakaro) return; // From Another Place

    // Upsert Account
    const account = await ctx.db
      .query('accounts')
      .withIndex('by_zernioId', (q) => q.eq('zernioId', args.zernioId))
      .first();
    const fields = { ...args, status: 'connected' as const, updated: Date.now(), organizationId: organization?._id };
    if (account) await ctx.db.patch(account._id, fields);
    else await ctx.db.insert('accounts', fields);
  }
});

export const internalDisconnect = internalMutation({
  args: {
    zernioId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Account
    const account = await ctx.db
      .query('accounts')
      .withIndex('by_zernioId', (q) => q.eq('zernioId', args.zernioId))
      .first();
    if (!account || account.status === 'disconnected') return; // Already Removed From the App

    // Update Account
    await ctx.db.patch(account._id, { status: 'disconnected', updated: Date.now() });

    // Notify Both Sides
    const notification = { name: 'Account Disconnected', content: `Connect ${account.name} again to keep publishing.`, starred: true };
    await createNotification(ctx, notification);
    if (account.organizationId) await createNotification(ctx, { ...notification, organizationId: account.organizationId });
  }
});

export const internalRemove = internalMutation({
  args: {
    id: v.id('accounts')
  },
  handler: async (ctx, args) => {
    // Remove Account
    if (await ctx.db.get(args.id)) await ctx.db.delete(args.id); // Unless Already Removed
  }
});

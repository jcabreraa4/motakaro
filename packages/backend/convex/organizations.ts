import { createClerkClient } from '@clerk/backend';
import { ConvexError, v } from 'convex/values';

import type { Id } from './_generated/dataModel';
import { action, internalAction, internalMutation, mutation, query } from './_generated/server';
import { getClientAuth, verifyAdminAuth } from './auth';
import { env } from './env';
import { organizationsPlan } from './schema';

export const list = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Organizations
    return await ctx.db.query('organizations').order('desc').collect();
  }
});

export const get = query({
  args: {
    id: v.optional(v.string()),
    clerkId: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    try {
      // Return Organization
      if (args.id) {
        return await ctx.db.get(args.id as Id<'organizations'>);
      } else if (args.clerkId) {
        return await ctx.db
          .query('organizations')
          .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId!))
          .first();
      }
    } catch {
      return null;
    }
  }
});

export const update = mutation({
  args: {
    id: v.id('organizations'),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    website: v.optional(v.string()),
    language: v.optional(v.string()),
    phone: v.optional(v.string()),
    twitter: v.optional(v.string()),
    linkedin: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Organization
    const organization = await ctx.db.get(args.id);
    if (!organization) throw new ConvexError('Organization not found');

    // Update Organization
    await ctx.db.patch(args.id, {
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.website !== undefined ? { website: args.website } : {}),
      ...(args.language !== undefined ? { language: args.language } : {}),
      ...(args.phone !== undefined ? { phone: args.phone } : {}),
      ...(args.twitter !== undefined ? { twitter: args.twitter } : {}),
      ...(args.linkedin !== undefined ? { linkedin: args.linkedin } : {}),
      updated: Date.now()
    });
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const clerkUpdate = action({
  args: {
    clerkId: v.string(),
    name: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Update Clerk
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.updateOrganization(args.clerkId, { name: args.name });
  }
});

export const clerkLogo = action({
  args: {
    clerkId: v.string(),
    file: v.bytes(),
    type: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Update Clerk
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.updateOrganizationLogo(args.clerkId, { file: new Blob([args.file], { type: args.type }) });
  }
});

// Client Functions

export const clientList = query({
  args: {},
  handler: async (ctx) => {
    // Obtain Identity
    const identity = await getClientAuth(ctx);
    if (!identity) return null;

    // Obtain Client
    const client = await ctx.db
      .query('clients')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', identity.subject))
      .first();
    if (!client) throw new ConvexError('Client not found');

    // Obtain Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_clientId', (q) => q.eq('clientId', client._id))
      .collect();

    // Return Organizations
    const organizations = await Promise.all(memberships.map((membership) => ctx.db.get(membership.organizationId)));
    return organizations.filter((organization) => organization !== null).map((organization) => ({ ...organization, note: undefined })); // Internal Note
  }
});

// Internal Mutations

export const internalUpsert = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    slug: v.string(),
    logo: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();

    if (organization) {
      // Update Organization
      await ctx.db.patch(organization._id, { ...args, updated: Date.now() });
    } else {
      // Create Organization
      await ctx.db.insert('organizations', {
        clerkId: args.clerkId,
        name: args.name,
        slug: args.slug,
        logo: args.logo,
        plan: 'inactive',
        onboarded: false,
        starred: false,
        updated: Date.now()
      });
    }
  }
});

export const internalRemove = internalMutation({
  args: {
    clerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Remove Memberships
    const memberships = await ctx.db
      .query('memberships')
      .withIndex('by_organizationId', (q) => q.eq('organizationId', organization._id))
      .collect();
    await Promise.all(memberships.map((membership) => ctx.db.delete(membership._id)));

    // Remove Organization
    await ctx.db.delete(organization._id);
  }
});

export const internalUpdate = internalMutation({
  args: {
    clerkId: v.string(),
    plan: organizationsPlan
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Update Organization
    await ctx.db.patch(organization._id, { ...args, updated: Date.now() });
  }
});

// Run Once in Production, Then Remove
export const internalMigrate = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Obtain Organizations
    const organizations = await ctx.db.query('organizations').collect();

    // Rename Plan and Remove Status
    await Promise.all(organizations.map((organization) => ctx.db.patch(organization._id, { status: undefined, ...(organization.plan === 'onboarding' ? { plan: 'inactive' as const } : {}) })));
    return organizations.length;
  }
});

// Internal Actions

export const disableDelete = internalAction({
  args: {
    clerkId: v.string()
  },
  handler: async (ctx, args) => {
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.updateOrganization(args.clerkId, {
      adminDeleteEnabled: false
    });
  }
});

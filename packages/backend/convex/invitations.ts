import { createClerkClient } from '@clerk/backend';
import { ConvexError, v } from 'convex/values';

import { action, query } from './_generated/server';
import { verifyAdminAuth } from './auth';
import { env } from './env';
import { internalMutation } from './functions';
import { membershipsRole } from './schema';

export const list = query({
  args: {
    organizationId: v.id('organizations')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Pending Invitations
    return await ctx.db
      .query('invitations')
      .withIndex('by_organizationId_expires', (q) => q.eq('organizationId', args.organizationId).gt('expires', Date.now()))
      .order('desc')
      .collect();
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Invitation
    const id = ctx.db.normalizeId('invitations', args.id);
    return id && (await ctx.db.get(id));
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const create = action({
  args: {
    organizationClerkId: v.string(),
    role: membershipsRole,
    email: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Create Invitation
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.createOrganizationInvitation({ organizationId: args.organizationClerkId, emailAddress: args.email, role: args.role });
  }
});

export const remove = action({
  args: {
    clerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Remove Invitation
    const clerk = createClerkClient({ secretKey: env.CLERK_CLIENTS_SECRET_KEY });
    await clerk.organizations.revokeOrganizationInvitation({ organizationId: args.organizationClerkId, invitationId: args.clerkId });
  }
});

// Internal Mutations

export const internalUpsert = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    role: membershipsRole,
    expires: v.number(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, { organizationClerkId, ...args }) => {
    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', organizationClerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain Invitation
    const invitation = await ctx.db
      .query('invitations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();

    if (invitation) {
      // Update Invitation
      await ctx.db.patch(invitation._id, { ...args, updated: Date.now() });
    } else {
      // Create Invitation
      await ctx.db.insert('invitations', { ...args, organizationId: organization._id, updated: Date.now() });
    }
  }
});

export const internalRemove = internalMutation({
  args: {
    clerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Invitation
    const invitation = await ctx.db
      .query('invitations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (!invitation) return; // If invitation or organization already deleted, race condition

    // Remove Invitation
    await ctx.db.delete(invitation._id);
  }
});

import { v } from 'convex/values';

import { clerk } from './clerk';
import { adminAction, adminQuery, internalMutation } from './functions';
import { getClerkRecord, getRecord, verifyClerkRecord } from './records';
import { membershipsRole } from './schema';

export const list = adminQuery({
  args: {
    organizationId: v.id('organizations')
  },
  handler: async (ctx, args) => {
    // Return Pending Invitations
    return await ctx.db
      .query('invitations')
      .withIndex('by_organizationId_expires', (q) => q.eq('organizationId', args.organizationId).gt('expires', Date.now()))
      .order('desc')
      .collect();
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Invitation
    return await getRecord(ctx, 'invitations', args.id);
  }
});

// Clerk Sends the Changes Back Through the Webhook
export const create = adminAction({
  args: {
    organizationClerkId: v.string(),
    role: membershipsRole,
    email: v.string()
  },
  handler: async (ctx, args) => {
    // Create Invitation
    await clerk.organizations.createOrganizationInvitation({ organizationId: args.organizationClerkId, emailAddress: args.email, role: args.role });
  }
});

export const remove = adminAction({
  args: {
    clerkId: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Remove Invitation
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
    const organization = await verifyClerkRecord(ctx, 'organizations', organizationClerkId);

    // Obtain Invitation
    const invitation = await getClerkRecord(ctx, 'invitations', args.clerkId);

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
    const invitation = await getClerkRecord(ctx, 'invitations', args.clerkId);
    if (!invitation) return; // If invitation or organization already deleted, race condition

    // Remove Invitation
    await ctx.db.delete(invitation._id);
  }
});

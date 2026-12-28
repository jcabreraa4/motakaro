import { ConvexError, v } from 'convex/values';

import { query } from './_generated/server';
import { verifyAdminAuth } from './auth';
import { internalMutation, mutation } from './functions';
import { createNotification } from './notifier';
import { getPage, pageArgs, select } from './pages';

export const browse = query({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Invoices
    return await getPage(ctx, 'invoices', args, { order: 'starred' });
  }
});

export const list = query({
  args: {
    organizationId: v.id('organizations')
  },
  handler: async (ctx, { organizationId }) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Organization Invoices
    return await select(ctx, 'invoices', { organizationId }).order('desc').collect();
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Invoice
    const id = ctx.db.normalizeId('invoices', args.id);
    return id && (await ctx.db.get(id));
  }
});

export const update = mutation({
  args: {
    id: v.id('invoices'),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Invoice
    const invoice = await ctx.db.get(args.id);
    if (!invoice) throw new ConvexError('Invoice not found');

    // Update Invoice
    await ctx.db.patch(args.id, {
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      updated: Date.now()
    });
  }
});

// Internal Mutations

export const internalCreate = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    amount: v.number(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.organizationClerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Obtain Invoice
    const invoice = await ctx.db
      .query('invoices')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.clerkId))
      .first();
    if (invoice) return; // If webhook already received, Clerk retries

    // Create Invoice
    await ctx.db.insert('invoices', {
      clerkId: args.clerkId,
      name: args.name,
      note: '',
      amount: args.amount,
      starred: false,
      updated: Date.now(),
      organizationId: organization._id
    });
  }
});

export const internalFail = internalMutation({
  args: {
    name: v.string(),
    organizationClerkId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Organization
    const organization = await ctx.db
      .query('organizations')
      .withIndex('by_clerkId', (q) => q.eq('clerkId', args.organizationClerkId))
      .first();
    if (!organization) throw new ConvexError('Organization not found');

    // Notify Motakaro
    await createNotification(ctx, {
      name: 'Payment Failed',
      content: `The ${args.name} payment of ${organization.name} failed.`,
      starred: true,
      link: `/motakaro/organizations/${organization._id}`
    });

    // Notify Organization
    await createNotification(ctx, {
      name: 'Payment Failed',
      content: `Your ${args.name} payment failed. Check your card in Organization, Billing.`,
      starred: true,
      organizationId: organization._id
    });
  }
});

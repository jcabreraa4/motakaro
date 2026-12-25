import { ConvexError, v } from 'convex/values';

import type { Id } from './_generated/dataModel';
import { internalMutation, mutation, query } from './_generated/server';
import { verifyAdminAuth } from './auth';

export const list = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Invoices
    return await ctx.db.query('invoices').order('desc').collect();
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
      // Return Invoice
      return await ctx.db.get(args.id as Id<'invoices'>);
    } catch {
      return null;
    }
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

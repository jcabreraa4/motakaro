import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, query } from './_generated/server';
import { internalMutation, mutation } from './functions';
import { cursorsTarget } from './schema';
import { canOpenTarget } from './utils/access';
import { verifyIdentity } from './utils/auth';
import { verifyClerkRecord } from './utils/records';

type Target = Doc<'cursors'>['target'];

// Time Before They Disappear
const personDuration = 30 * 1000;
export const agentDuration = 4 * 1000;

function getCursor(ctx: QueryCtx | MutationCtx, target: Target, sessionId: string) {
  return ctx.db
    .query('cursors')
    .withIndex('by_target_sessionId', (q) => q.eq('target', target).eq('sessionId', sessionId))
    .first();
}

export async function saveCursor(ctx: MutationCtx, args: Omit<Doc<'cursors'>, '_id' | '_creationTime' | 'updated'>, duration: number) {
  const cursor = { ...args, updated: Date.now() };

  // Update Cursor
  const existing = await getCursor(ctx, args.target, args.sessionId);
  if (existing) return await ctx.db.patch(existing._id, cursor);

  // Create Cursor
  const id = await ctx.db.insert('cursors', cursor);
  await ctx.scheduler.runAfter(duration, internal.cursors.internalExpire, { id, duration });
}

export const list = query({
  args: {
    target: cursorsTarget,
    sessionId: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Access
    await verifyIdentity(ctx);
    if (!(await canOpenTarget(ctx, args.target, null))) return [];

    // Return Other Cursors
    const cursors = await ctx.db
      .query('cursors')
      .withIndex('by_target_sessionId', (q) => q.eq('target', args.target))
      .collect();
    return cursors.filter(({ sessionId }) => sessionId !== args.sessionId).map(({ _id: id, name, anchor, head, version }) => ({ id, name, anchor, head, version }));
  }
});

export const upsert = mutation({
  args: {
    target: cursorsTarget,
    sessionId: v.string(),
    anchor: v.number(),
    head: v.number(),
    version: v.number()
  },
  handler: async (ctx, args) => {
    // Verify Access
    const { identity, issuer } = await verifyIdentity(ctx);
    if (!(await canOpenTarget(ctx, args.target, null))) return;

    // Save Cursor
    const { name, surname } = await verifyClerkRecord(ctx, issuer, identity.subject);
    await saveCursor(ctx, { ...args, name: `${name} ${surname}`.trim() }, personDuration);
  }
});

export const remove = mutation({
  args: {
    target: cursorsTarget,
    sessionId: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Access
    await verifyIdentity(ctx);
    if (!(await canOpenTarget(ctx, args.target, null))) return;

    // Remove Cursor
    const cursor = await getCursor(ctx, args.target, args.sessionId);
    if (cursor) await ctx.db.delete(cursor._id);
  }
});

export const internalExpire = internalMutation({
  args: {
    id: v.id('cursors'),
    duration: v.number()
  },
  handler: async (ctx, args) => {
    // Check Cursor
    const cursor = await ctx.db.get(args.id);
    if (!cursor) return;

    // Wait While It Moves
    const left = cursor.updated + args.duration - Date.now();
    if (left > 0) {
      await ctx.scheduler.runAfter(left, internal.cursors.internalExpire, args);
      return;
    }

    // Remove Cursor
    await ctx.db.delete(args.id);
  }
});

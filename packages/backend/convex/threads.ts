import { ConvexError, v } from 'convex/values';

import { type MutationCtx, type QueryCtx, mutation, query } from './_generated/server';
import { verifyIdentity } from './auth';

// Eve Ends Threads After 30 Idle Days
const maxAge = 30 * 24 * 60 * 60 * 1000;

// Threads Belong to One Person in One Organization
async function verifyOwner(ctx: QueryCtx | MutationCtx) {
  const { identity } = await verifyIdentity(ctx);
  return { userId: identity.subject, orgId: (identity.org_id as string) || undefined };
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    const { userId, orgId } = await verifyOwner(ctx);

    // Return Threads
    return await ctx.db
      .query('threads')
      .withIndex('by_userId_orgId_updated', (q) =>
        q
          .eq('userId', userId)
          .eq('orgId', orgId)
          .gt('updated', Date.now() - maxAge)
      )
      .order('desc')
      .take(50);
  }
});

export const upsert = mutation({
  args: {
    sessionId: v.string(),
    name: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const { userId, orgId } = await verifyOwner(ctx);

    // Obtain Thread
    const thread = await ctx.db
      .query('threads')
      .withIndex('by_sessionId', (q) => q.eq('sessionId', args.sessionId))
      .first();

    // Create Thread
    if (!thread) {
      await ctx.db.insert('threads', {
        sessionId: args.sessionId,
        name: args.name.trim().slice(0, 100),
        updated: Date.now(),
        userId,
        orgId
      });
      return;
    }

    // Check Access
    if (thread.userId !== userId || thread.orgId !== orgId) throw new ConvexError('Unauthorized');

    // Update Thread
    await ctx.db.patch(thread._id, { updated: Date.now() });
  }
});

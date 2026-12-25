import { ConvexError, v } from 'convex/values';

import { type MutationCtx, type QueryCtx, mutation, query } from './_generated/server';
import { verifyIdentity } from './auth';

// Eve Ends Threads After 30 Idle Days
const maxAge = 30 * 24 * 60 * 60 * 1000;

// Threads Belong to One Person in One Organization, Admins Have None
async function verifyOwner(ctx: QueryCtx | MutationCtx) {
  const { identity, issuer } = await verifyIdentity(ctx);
  const orgId = (identity.org_id as string) || undefined;
  if (issuer === 'clients' && !orgId) throw new ConvexError('Unauthorized');
  return { userId: identity.subject, orgId };
}

// Shared Threads Are Open to the Whole Organization
async function findThread(ctx: QueryCtx | MutationCtx, sessionId: string) {
  const { userId, orgId } = await verifyOwner(ctx);

  // Obtain Thread
  const thread = await ctx.db
    .query('threads')
    .withIndex('by_sessionId', (q) => q.eq('sessionId', sessionId))
    .first();
  if (!thread) return null;

  // Check Access
  const owned = thread.userId === userId;
  if (thread.orgId !== orgId || (!owned && !thread.shared)) throw new ConvexError('Unauthorized');

  // Return Thread
  return { ...thread, owned };
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    // Verify Identity
    const { userId, orgId } = await verifyOwner(ctx);

    // Obtain Threads
    const oldest = Date.now() - maxAge;
    const [personal, shared] = await Promise.all([
      ctx.db
        .query('threads')
        .withIndex('by_userId_orgId_updated', (q) => q.eq('userId', userId).eq('orgId', orgId).gt('updated', oldest))
        .order('desc')
        .take(50),
      ctx.db
        .query('threads')
        .withIndex('by_orgId_shared_updated', (q) => q.eq('orgId', orgId).eq('shared', true).gt('updated', oldest))
        .order('desc')
        .take(50)
    ]);

    // Return Threads
    return [...personal, ...shared.filter((thread) => thread.userId !== userId)].sort((a, b) => b.updated - a.updated).map((thread) => ({ ...thread, owned: thread.userId === userId }));
  }
});

// Eve Asks Before Opening a Thread to Someone Else
export const get = query({
  args: {
    sessionId: v.string()
  },
  handler: async (ctx, args) => {
    try {
      // Return Thread
      return await findThread(ctx, args.sessionId);
    } catch {
      return null;
    }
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
    const thread = await findThread(ctx, args.sessionId);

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

    // Update Thread
    await ctx.db.patch(thread._id, { updated: Date.now() });
  }
});

export const update = mutation({
  args: {
    sessionId: v.string(),
    shared: v.boolean()
  },
  handler: async (ctx, args) => {
    // Obtain Thread
    const thread = await findThread(ctx, args.sessionId);
    if (!thread) throw new ConvexError('Thread not found');

    // Only the Owner Shares
    if (!thread.owned) throw new ConvexError('Unauthorized');

    // Update Thread
    await ctx.db.patch(thread._id, { shared: args.shared });
  }
});

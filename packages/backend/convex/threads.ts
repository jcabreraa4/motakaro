import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, query } from './_generated/server';
import { copyFiles, detachFiles } from './attachments';
import { internalMutation, mutation } from './functions';
import { threadsStatus } from './schema';
import { canOpenThread, verifyOwner } from './utils/access';

// Eve Limit
const maxAge = 30 * 24 * 60 * 60 * 1000;

// Broken Turns Never End
const maxTurn = 60 * 60 * 1000;

async function findThread(ctx: QueryCtx | MutationCtx, sessionId: string) {
  // Verify Identity
  const { userId } = await verifyOwner(ctx);

  // Obtain Thread
  const thread = await ctx.db
    .query('threads')
    .withIndex('by_sessionId', (q) => q.eq('sessionId', sessionId))
    .first();
  if (!thread) return null;

  // Check Access
  if (!(await canOpenThread(ctx, thread))) throw new ConvexError('Unauthorized');

  // Return Thread
  return { ...thread, owned: thread.userId === userId };
}

// Only for Its Owner
async function findOwned(ctx: MutationCtx, sessionId: string) {
  const thread = await findThread(ctx, sessionId);
  if (!thread) throw new ConvexError('Thread not found');
  if (!thread.owned) throw new ConvexError('Unauthorized');
  return thread;
}

async function removeThread(ctx: MutationCtx, id: Id<'threads'>) {
  await ctx.db.patch(id, { name: '', shared: false, removed: true });
  await detachFiles(ctx, id);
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
        .filter((q) => q.neq(q.field('removed'), true))
        .take(50),
      ctx.db
        .query('threads')
        .withIndex('by_orgId_shared_updated', (q) => q.eq('orgId', orgId).eq('shared', true).gt('updated', oldest))
        .order('desc')
        .take(50)
    ]);

    // Return Threads
    return [...personal, ...shared.filter((thread) => thread.userId !== userId)].sort((a, b) => b.updated - a.updated).map((thread) => ({ ...thread, owned: thread.userId === userId, status: thread.status === 'working' && thread.updated < Date.now() - maxTurn ? undefined : thread.status }));
  }
});

// Asked by Eve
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
    name: v.string(),
    source: v.optional(v.string()) // Original Thread
  },
  handler: async (ctx, args) => {
    // Verify Identity
    const { userId, orgId } = await verifyOwner(ctx);

    // Obtain Thread
    const thread = await findThread(ctx, args.sessionId);

    // Create or Update Thread
    const name = args.name.trim().slice(0, 100);
    const id = thread?._id ?? (await ctx.db.insert('threads', { sessionId: args.sessionId, name, updated: Date.now(), userId, orgId }));
    if (thread) await ctx.db.patch(id, { updated: Date.now() });

    // Keep Files of the Source
    const source = args.source && (await findThread(ctx, args.source));
    if (!source) return;
    await ctx.db.patch(id, { name }); // Agents Do Not Know It
    await copyFiles(ctx, source._id, id);
  }
});

// Told by Eve
export const track = mutation({
  args: {
    sessionId: v.string(),
    status: v.optional(threadsStatus)
  },
  handler: async (ctx, args) => {
    // Obtain Thread
    const thread = await findThread(ctx, args.sessionId);
    if (!thread) return;

    // Update Thread
    await ctx.db.patch(thread._id, { status: args.status, updated: Date.now() });
  }
});

export const remove = mutation({
  args: {
    sessionId: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Thread
    const thread = await findOwned(ctx, args.sessionId);

    // Remove Thread
    await removeThread(ctx, thread._id);
  }
});

export const update = mutation({
  args: {
    sessionId: v.string(),
    name: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    shared: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Obtain Thread
    const thread = await findOwned(ctx, args.sessionId);

    // Update Thread
    await ctx.db.patch(thread._id, {
      ...(args.name !== undefined ? { name: args.name.trim().slice(0, 100) } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {}),
      ...(args.shared !== undefined ? { shared: args.shared } : {})
    });
  }
});

// Internal Mutations

export const internalClean = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Obtain Expired
    const expired = await ctx.db
      .query('threads')
      .withIndex('by_removed_updated', (q) => q.eq('removed', undefined).lt('updated', Date.now() - maxAge))
      .take(10);

    // Remove Expired
    for (const thread of expired) await removeThread(ctx, thread._id);

    // Continue in Batches
    if (expired.length === 10) await ctx.scheduler.runAfter(0, internal.threads.internalClean, {});
  }
});

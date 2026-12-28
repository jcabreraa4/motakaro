import { MINUTE, RateLimiter } from '@convex-dev/rate-limiter';
import { ConvexError, v } from 'convex/values';

import { components, internal } from './_generated/api';
import type { Id } from './_generated/dataModel';
import { type MutationCtx, query } from './_generated/server';
import { verifyAdminAuth } from './auth';
import { internalMutation, mutation } from './functions';
import { getPage, pageArgs } from './pages';

// Conversations Limits

const conversationsDuration = 90 * 24 * 60 * 60 * 1000; // The Privacy Policy Says the Same
const maxMessages = 100;
const maxQuestion = 4_000;
const maxAnswer = 32_000;

// Shared by All the Visitors, Since the Landing Has No Session
const rateLimiter = new RateLimiter(components.rateLimiter, {
  conversations: { kind: 'token bucket', rate: 60, period: MINUTE }
});

async function removeConversation(ctx: MutationCtx, id: Id<'conversations'>) {
  // Remove Messages
  const messages = await ctx.db
    .query('messages')
    .withIndex('by_conversationId', (q) => q.eq('conversationId', id))
    .collect();
  await Promise.all(messages.map((message) => ctx.db.delete(message._id)));

  // Remove Conversation
  await ctx.db.delete(id);
}

export const browse = query({
  args: pageArgs,
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Return Conversations
    return await getPage(ctx, 'conversations', args);
  }
});

export const get = query({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Conversation
    const id = ctx.db.normalizeId('conversations', args.id);
    const conversation = id && (await ctx.db.get(id));
    if (!conversation) return null;

    // Obtain Messages
    const history = await ctx.db
      .query('messages')
      .withIndex('by_conversationId', (q) => q.eq('conversationId', conversation._id))
      .collect();

    // Return Conversation
    return { ...conversation, history, expires: conversation.starred ? null : conversation.updated + conversationsDuration };
  }
});

export const append = mutation({
  args: {
    chatId: v.string(),
    question: v.string(),
    answer: v.string()
  },
  handler: async (ctx, args) => {
    // Check Limits
    await rateLimiter.limit(ctx, 'conversations', { throws: true });
    if (args.chatId.length > 64) throw new ConvexError('Conversation not valid');

    // Obtain Conversation
    const conversation = await ctx.db
      .query('conversations')
      .withIndex('by_chatId', (q) => q.eq('chatId', args.chatId))
      .first();
    if (conversation && conversation.messages >= maxMessages) return;

    // Upsert Conversation
    const messages = (conversation?.messages ?? 0) + 2;
    const conversationId = conversation?._id ?? (await ctx.db.insert('conversations', { chatId: args.chatId, name: args.question.slice(0, 200), note: '', messages, starred: false, updated: Date.now() }));
    if (conversation) await ctx.db.patch(conversationId, { messages, updated: Date.now() });

    // Create Messages
    await ctx.db.insert('messages', { role: 'user', text: args.question.slice(0, maxQuestion), conversationId });
    await ctx.db.insert('messages', { role: 'assistant', text: args.answer.slice(0, maxAnswer), conversationId });
  }
});

export const remove = mutation({
  args: {
    id: v.id('conversations')
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Conversation
    const conversation = await ctx.db.get(args.id);
    if (!conversation) throw new ConvexError('Conversation not found');

    // Remove Conversation
    await removeConversation(ctx, args.id);
  }
});

export const update = mutation({
  args: {
    id: v.id('conversations'),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean())
  },
  handler: async (ctx, args) => {
    // Verify Identity
    await verifyAdminAuth(ctx);

    // Obtain Conversation
    const conversation = await ctx.db.get(args.id);
    if (!conversation) throw new ConvexError('Conversation not found');

    // Update Conversation
    await ctx.db.patch(args.id, {
      ...(args.note !== undefined ? { note: args.note } : {}),
      ...(args.starred !== undefined ? { starred: args.starred } : {})
    });
  }
});

// Runs Once a Day, the Favorites Are Kept
export const internalClean = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Obtain Expired
    const expired = await ctx.db
      .query('conversations')
      .withIndex('by_starred_updated', (q) => q.eq('starred', false).lt('updated', Date.now() - conversationsDuration))
      .take(10);

    // Remove Expired
    for (const conversation of expired) await removeConversation(ctx, conversation._id);

    // Continue in Batches
    if (expired.length === 10) await ctx.scheduler.runAfter(0, internal.conversations.internalClean, {});
  }
});

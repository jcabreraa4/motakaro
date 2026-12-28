import { afterEach, describe, expect, test, vi } from 'vitest';

import { api, internal } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';

const day = 24 * 60 * 60 * 1000;
const firstPage = { search: '', paginationOpts: { numItems: 10, cursor: null } };

afterEach(() => {
  vi.useRealTimers();
});

// Conversations Tests

describe('Convex conversations', () => {
  test('gathers the messages of each chat in one conversation', async () => {
    // Create Backend
    const t = createTestBackend();
    await t.mutation(api.conversations.append, { chatId: 'a', question: 'What do you do?', answer: 'GTM.' });
    await t.mutation(api.conversations.append, { chatId: 'a', question: 'How much?', answer: 'Book a call.' });
    await t.mutation(api.conversations.append, { chatId: 'b', question: 'Hello', answer: 'Hi.' });

    // Verify List
    const { page: conversations } = await asAdmin(t).query(api.conversations.browse, firstPage);
    expect(conversations).toHaveLength(2);
    const conversation = conversations.find(({ chatId }) => chatId === 'a')!;
    expect(conversation).toMatchObject({ name: 'What do you do?', messages: 4, starred: false });

    // Verify Messages
    const record = await asAdmin(t).query(api.conversations.get, { id: conversation._id });
    expect(record!.history.map(({ role, text }) => [role, text])).toEqual([
      ['user', 'What do you do?'],
      ['assistant', 'GTM.'],
      ['user', 'How much?'],
      ['assistant', 'Book a call.']
    ]);
    expect(record!.expires).toBe(record!.updated + 90 * day);
  });

  test('only opens the conversations to admins', async () => {
    // Create Backend
    const t = createTestBackend();
    await t.mutation(api.conversations.append, { chatId: 'a', question: 'Hello', answer: 'Hi.' });
    const {
      page: [conversation]
    } = await asAdmin(t).query(api.conversations.browse, firstPage);
    const id = conversation!._id;

    // Verify Access
    for (const visitor of [t, asClient(t)]) {
      await expect(visitor.query(api.conversations.browse, firstPage)).rejects.toThrow('Unauthorized');
      await expect(visitor.query(api.conversations.get, { id })).rejects.toThrow('Unauthorized');
      await expect(visitor.mutation(api.conversations.update, { id, note: 'Hacked' })).rejects.toThrow('Unauthorized');
      await expect(visitor.mutation(api.conversations.remove, { id })).rejects.toThrow('Unauthorized');
    }
  });

  test('stops saving long conversations and too many messages', async () => {
    // Create Backend
    const t = createTestBackend();
    await t.run((ctx) => ctx.db.insert('conversations', { chatId: 'long', name: 'Long', note: '', messages: 100, starred: false, updated: 1 }));

    // Verify Length
    await t.mutation(api.conversations.append, { chatId: 'long', question: 'More', answer: 'No.' });
    expect(await t.run((ctx) => ctx.db.query('messages').collect())).toEqual([]);

    // Verify Rate
    const append = () => t.mutation(api.conversations.append, { chatId: 'a', question: 'Hello', answer: 'Hi.' });
    await expect(
      (async () => {
        for (let index = 0; index < 100; index++) await append();
      })()
    ).rejects.toThrow('RateLimited');
  });

  test('removes a conversation with its messages', async () => {
    // Create Backend
    const t = createTestBackend();
    await t.mutation(api.conversations.append, { chatId: 'a', question: 'Hello', answer: 'Hi.' });
    const {
      page: [conversation]
    } = await asAdmin(t).query(api.conversations.browse, firstPage);

    // Verify Remove
    await asAdmin(t).mutation(api.conversations.remove, { id: conversation!._id });
    expect(await t.run((ctx) => ctx.db.query('conversations').collect())).toEqual([]);
    expect(await t.run((ctx) => ctx.db.query('messages').collect())).toEqual([]);
  });

  test('cleans the conversations after 90 days, except the favorites', async () => {
    // Create Backend
    vi.useFakeTimers();
    const t = createTestBackend();
    const now = Date.now();
    await t.run(async (ctx) => {
      const base = { note: '', messages: 2, starred: false, updated: now - 91 * day };
      for (let index = 0; index < 12; index++) {
        const conversationId = await ctx.db.insert('conversations', { ...base, chatId: `old-${index}`, name: 'Old' });
        await ctx.db.insert('messages', { role: 'user', text: 'Old', conversationId });
      }
      await ctx.db.insert('conversations', { ...base, chatId: 'favorite', name: 'Favorite', starred: true });
      await ctx.db.insert('conversations', { ...base, chatId: 'recent', name: 'Recent', updated: now - 89 * day });
    });

    // Verify Clean
    await t.mutation(internal.conversations.internalClean, {});
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    const conversations = await t.run((ctx) => ctx.db.query('conversations').collect());
    expect(conversations.map(({ name }) => name).sort()).toEqual(['Favorite', 'Recent']);
    expect(await t.run((ctx) => ctx.db.query('messages').collect())).toEqual([]);

    // Verify Note Does Not Extend It
    const recent = conversations.find(({ name }) => name === 'Recent')!;
    await asAdmin(t).mutation(api.conversations.update, { id: recent._id, note: 'Good lead' });
    expect(await t.run((ctx) => ctx.db.get(recent._id))).toMatchObject({ note: 'Good lead', updated: recent.updated });
  });
});

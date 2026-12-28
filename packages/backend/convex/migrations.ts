import { internalMutation } from './_generated/server';
import { toWords } from './words';

// Run Once After the Deploy, for the Records Created Before
export const internalWords = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Update Documents
    const documents = await ctx.db.query('documents').collect();
    await Promise.all(documents.map(({ _id, name }) => ctx.db.patch(_id, { words: toWords(name) })));

    // Update Conversations
    const conversations = await ctx.db.query('conversations').collect();
    await Promise.all(conversations.map(({ _id, name, note }) => ctx.db.patch(_id, { words: toWords(name, note) })));

    // Return Total
    return documents.length + conversations.length;
  }
});

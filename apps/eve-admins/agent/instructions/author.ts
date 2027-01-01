import { defineDynamic, defineInstructions } from 'eve/instructions';

import { describeAuthor, readUserId } from '@/agent/lib/clerk';

// When the Person Changes
export default defineDynamic(async (ctx) => {
  const userId = await readUserId(ctx);
  if (!userId) return null;

  // Obtain Author
  const author = await ctx.memo(userId, () => describeAuthor(userId)).catch(() => null);

  // Return Instructions
  return author ? defineInstructions({ content: `The next messages are written by ${author}.`, role: 'user' }) : null;
});

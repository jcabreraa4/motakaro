import { defineDynamic, defineInstructions } from 'eve/instructions';

import { describeAuthor } from '@/agent/lib/clerk';

// Joins the Thread Only When the Person Changes
export default defineDynamic(async (ctx) => {
  const userId = ctx.session.auth.current?.attributes.userId;
  if (typeof userId !== 'string') return null;

  // Obtain Author, the Agent Can Answer Without It
  const author = await ctx.memo(userId, () => describeAuthor(userId)).catch(() => null);

  // Return Instructions
  return author ? defineInstructions({ content: `The next messages are written by ${author}.`, role: 'user' }) : null;
});

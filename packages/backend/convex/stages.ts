import { v } from 'convex/values';

import { sharedQuery } from './functions';
import { getSharedRecord } from './utils/records';

export const list = sharedQuery({
  args: {
    personId: v.id('people')
  },
  handler: async (ctx, { personId }) => {
    // Verify Person
    if (!(await getSharedRecord(ctx, 'people', personId))) return [];

    // Return Stages
    return await ctx.db
      .query('stages')
      .withIndex('by_personId', (q) => q.eq('personId', personId))
      .order('desc')
      .collect();
  }
});

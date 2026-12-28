import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { TableNames } from './_generated/dataModel';
import { derived } from './derived';
import { internalMutation } from './functions';

const tables = Object.keys(derived) as TableNames[];

// Run Once After Adding a Derived Field, Every Record Is Written Again in Parts
export const internalDerive = internalMutation({
  args: {
    index: v.optional(v.number()), // Of the Table
    cursor: v.optional(v.string())
  },
  handler: async (ctx, { index = 0, cursor }) => {
    // Update Records
    const { page, isDone, continueCursor } = await ctx.db.query(tables[index]!).paginate({ numItems: 200, cursor: cursor ?? null });
    for (const record of page) await ctx.db.patch(record._id, {});

    // Continue With the Next Ones
    const next = isDone ? { index: index + 1 } : { index, cursor: continueCursor };
    if (tables[next.index]) await ctx.scheduler.runAfter(0, internal.migrations.internalDerive, next);
  }
});

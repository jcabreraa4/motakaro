import { v } from 'convex/values';

import { internal } from './_generated/api';
import type { TableNames } from './_generated/dataModel';
import { derived, getChanges } from './derived';
import { internalMutation } from './functions';

const tables = Object.keys(derived) as TableNames[];

const maxBytes = 2 * 1024 * 1024; // Documents Can Be Long

// Runs After Every Deploy, Only Writes the Records Without Their Last Derived Fields
export const internalDerive = internalMutation({
  args: {
    index: v.optional(v.number()), // Of the Table
    cursor: v.optional(v.string())
  },
  handler: async (ctx, { index = 0, cursor }) => {
    // Update Records
    const table = tables[index]!;
    const { page, isDone, continueCursor } = await ctx.db.query(table).paginate({ numItems: 200, cursor: cursor ?? null, maximumBytesRead: maxBytes });
    for (const record of page) {
      const changes = await getChanges(ctx, table, record);
      if (changes) await ctx.db.patch(record._id, changes);
    }

    // Continue With the Next Ones
    const next = isDone ? { index: index + 1 } : { index, cursor: continueCursor };
    if (tables[next.index]) await ctx.scheduler.runAfter(0, internal.migrations.internalDerive, next);
  }
});

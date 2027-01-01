import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

// Written by the Motakaro Team
export const tasks = defineSection({
  name: 'task',
  list: (ctx) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.tasks.clientBrowse, { search: '', paginationOpts })),
  get: ({ convex }, id) => convex.query(api.tasks.clientGet, { id }),
  toRow: (task) => ({
    id: task._id,
    name: task.name,
    date: task.due, // Without Hour
    status: task.status,
    starred: task.clientStarred
  }),
  update: {
    input: z.object({ starred: z.boolean() }),
    run: ({ convex }, task, { starred }) => convex.mutation(api.tasks.clientUpdate, { id: task._id, clientStarred: starred })
  }
});

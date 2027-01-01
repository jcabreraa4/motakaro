import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { localDay, recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

import { listEverywhere } from '@/agent/lib/records/list-everywhere';

const fields = z.object({
  name: z.string(),
  note: z.string().describe('Internal, the client does not see it'),
  status: z.enum(['pending', 'ongoing', 'finished']),
  due: localDay.nullable(),
  adminIds: z.array(recordId('admins')).describe('Who does it'),
  starred: z.boolean(),
  clientVisible: z.boolean().describe('The client sees the task'),
  clientStarred: z.boolean().describe('Starred for the client')
});

export const tasks = defineSection({
  name: 'task',
  list: async (ctx, { organizationId, mine }) => (mine ? await ctx.convex.query(api.tasks.list, { mine }) : await listEverywhere(ctx, organizationId, (organizationId) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.tasks.browse, { search: '', organizationId, paginationOpts })))),
  get: ({ convex }, id) => convex.query(api.tasks.get, { id }),
  toRow: (task, { names }) => ({
    id: task._id,
    name: task.name,
    date: task.due, // Without Hour
    status: task.status,
    assignees: task.adminIds.map((id) => names[id]),
    prospect: task.person,
    organization: task.organizationId ? names[task.organizationId] : 'Motakaro',
    note: task.note || undefined,
    starred: task.starred,
    clientVisible: task.clientVisible,
    clientStarred: task.clientStarred
  }),
  create: {
    input: fields
      .partial()
      .required({ name: true })
      .extend({
        personId: recordId('people').describe('Only when the task is about a prospect, who has to be of the same organization').optional(),
        organizationId: recordId('organizations').nullable().describe('Null only for the internal tasks of Motakaro')
      }),
    run: ({ convex }, { due, organizationId, ...data }) => convex.mutation(api.tasks.create, { note: '', status: 'pending', adminIds: [], starred: false, clientVisible: false, clientStarred: false, ...data, due: due ?? undefined, organizationId: organizationId ?? undefined })
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, task, data) => convex.mutation(api.tasks.update, { id: task._id, ...data })
  },
  remove: ({ convex }, task) => convex.mutation(api.tasks.remove, { id: task._id })
});

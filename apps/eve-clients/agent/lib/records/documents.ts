import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

const fields = z.object({
  name: z.string(),
  note: z.string(),
  starred: z.boolean()
});

export const documents = defineSection({
  name: 'document',
  list: (ctx) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.documents.clientBrowse, { search: '', paginationOpts })),
  get: ({ convex }, id) => convex.query(api.documents.clientGet, { id }),
  toRow: (document, { timeZone }) => ({
    id: document._id,
    name: document.name,
    date: formatDate(document.updated, timeZone),
    note: document.clientNote || undefined,
    starred: document.clientStarred
  }),
  read: async ({ convex }, document) => ({ blocks: await convex.query(api.texts.read, { id: document._id }) }),
  create: {
    input: fields
      .partial()
      .required({ name: true })
      .extend({ markdown: z.string().describe('Whole text, without repeating the name as a title') }),
    async run({ convex }, { markdown, note, starred, ...data }) {
      const id = await convex.mutation(api.documents.clientCreate, {});
      if (markdown) await convex.mutation(api.texts.write, { id, markdown });
      await convex.mutation(api.documents.clientUpdate, { id, ...data, clientNote: note, clientStarred: starred });
      return id;
    }
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, document, { note, starred, ...data }) => convex.mutation(api.documents.clientUpdate, { id: document._id, ...data, clientNote: note, clientStarred: starred })
  },
  remove: ({ convex }, document) => convex.mutation(api.documents.clientRemove, { id: document._id })
});

import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

import { listEverywhere } from '@/agent/lib/records/list-everywhere';

const fields = z.object({
  name: z.string(),
  note: z.string().describe('Only for the team'),
  starred: z.boolean(),
  clientVisible: z.boolean().describe('The client sees and edits the document'),
  clientNote: z.string().describe('The one that the client sees and writes'),
  clientStarred: z.boolean().describe('Starred for the client')
});

export const documents = defineSection({
  name: 'document',
  list: (ctx, { organizationId }) => listEverywhere(ctx, organizationId, (organizationId) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.documents.browse, { search: '', organizationId, paginationOpts }))),
  get: ({ convex }, id) => convex.query(api.documents.get, { id }),
  toRow: (document, { timeZone, names }) => ({
    id: document._id,
    name: document.name,
    date: formatDate(document.updated, timeZone),
    organization: document.organizationId ? names[document.organizationId] : 'Motakaro',
    note: document.note || undefined,
    starred: document.starred,
    clientVisible: document.clientVisible,
    clientNote: document.clientNote || undefined,
    clientStarred: document.clientStarred
  }),
  read: async ({ convex }, document) => ({ blocks: await convex.query(api.texts.read, { id: document._id }) }),
  create: {
    input: fields
      .partial()
      .required({ name: true })
      .extend({
        organizationId: recordId('organizations').nullable().describe('Null only for the internal documents of Motakaro'),
        markdown: z.string().describe('Whole text, without repeating the name as a title')
      }),
    async run({ convex }, { organizationId, markdown, ...data }) {
      const id = await convex.mutation(api.documents.create, { organizationId: organizationId ?? undefined });
      if (markdown) await convex.mutation(api.texts.write, { id, markdown });
      await convex.mutation(api.documents.update, { id, ...data });
      return id;
    }
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, document, data) => convex.mutation(api.documents.update, { id: document._id, ...data })
  },
  remove: ({ convex }, document) => convex.mutation(api.documents.remove, { id: document._id })
});

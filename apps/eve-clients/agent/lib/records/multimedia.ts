import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { openFile, readAttachment, uploadFile } from '@workspace/records/utils/files';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

const fields = z.object({
  name: z.string().describe('With its extension'),
  note: z.string(),
  starred: z.boolean()
});

export const multimedia = defineSection({
  name: 'file',
  list: (ctx) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.multimedia.clientBrowse, { search: '', paginationOpts })),
  get: ({ convex }, id) => convex.query(api.multimedia.clientGet, { id }),
  toRow: (file, { timeZone }) => ({
    id: file._id,
    name: file.name,
    date: formatDate(file._creationTime, timeZone),
    type: file.type,
    size: file.size,
    note: file.clientNote || undefined,
    starred: file.clientStarred
  }),
  read: (ctx, file) => openFile(ctx, file),
  create: {
    input: fields
      .partial()
      .required({ name: true })
      .extend({ path: z.string().describe('Whole path of a file attached to the thread') }),
    async run(ctx, { path, note, starred, ...data }) {
      const file = await readAttachment(path, ctx);
      const key = await uploadFile(ctx.convex, file);
      const id = await ctx.convex.mutation(api.multimedia.clientCreate, { name: file.name, key, bucket: 'private', type: file.type, size: file.data.length });
      await ctx.convex.mutation(api.multimedia.clientUpdate, { id, ...data, clientNote: note, clientStarred: starred });
      return id;
    }
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, file, { note, starred, ...data }) => convex.mutation(api.multimedia.clientUpdate, { id: file._id, ...data, clientNote: note, clientStarred: starred })
  },
  remove: ({ convex }, file) => convex.mutation(api.multimedia.clientRemove, { id: file._id })
});

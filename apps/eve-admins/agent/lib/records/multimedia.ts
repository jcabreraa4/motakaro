import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { recordId } from '@workspace/records/utils/fields';
import { openFile, uploadFile } from '@workspace/records/utils/files';
import { defineSection } from '@workspace/records/workspace';

import { readFile } from '@/agent/lib/multimedia';
import { listEverywhere } from '@/agent/lib/records/list-everywhere';

const fields = z.object({
  name: z.string().describe('With its extension'),
  note: z.string(),
  starred: z.boolean(),
  clientVisible: z.boolean().describe('The client sees the file')
});

export const multimedia = defineSection({
  name: 'file',
  list: (ctx, { organizationId }) => listEverywhere(ctx, organizationId, (organizationId) => ctx.convex.query(api.multimedia.list, { organizationId })),
  get: ({ convex }, id) => convex.query(api.multimedia.get, { id }),
  toRow: (file, { timeZone, names }) => ({
    id: file._id,
    name: file.name,
    date: formatDate(file._creationTime, timeZone),
    type: file.type,
    size: file.size,
    organization: file.organizationId ? names[file.organizationId] : 'Motakaro',
    note: file.note || undefined,
    starred: file.starred,
    clientVisible: file.clientVisible
  }),
  read: (ctx, file) => openFile(ctx, file),
  create: {
    input: fields.partial().extend({
      organizationId: recordId('organizations').optional().describe('Omit it for the internal files of Motakaro'),
      source: z.string().describe('Id of a generated file or path of an attached one')
    }),
    async run(ctx, { organizationId, source, ...data }) {
      const file = await readFile(source, ctx);
      const key = await uploadFile(ctx.convex, file);
      const id = await ctx.convex.mutation(api.multimedia.create, { name: file.name, key, bucket: 'private', type: file.type, size: file.data.length, organizationId });
      await ctx.convex.mutation(api.multimedia.update, { id, ...data });
      return id;
    }
  },
  update: {
    input: fields.partial(),
    run: ({ convex }, file, data) => convex.mutation(api.multimedia.update, { id: file._id, ...data })
  },
  remove: ({ convex }, file) => convex.mutation(api.multimedia.remove, { id: file._id })
});

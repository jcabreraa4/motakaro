import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { type RecordsContext, defineSection } from '@workspace/records/workspace';

const fields = z.object({
  name: z.string(),
  note: z.string().describe('Internal, visitors do not see it'),
  slug: z.string().describe('Address in the landing, from the name by default'),
  thumbnail: z.string().describe('Link of an image, or id of one of the library or generated in the thread'),
  starred: z.boolean(),
  published: z.boolean().describe('Everyone sees it in the landing')
});

// The Landing Only Shows Public Images
const isPrivate = ({ thumbnail }: { thumbnail?: string }) => !!thumbnail && !thumbnail.startsWith('http');

async function publishThumbnail({ convex }: RecordsContext, thumbnail?: string) {
  if (!thumbnail || !isPrivate({ thumbnail })) return thumbnail;

  const id = thumbnail as Id<'multimedia'>;
  await convex.mutation(api.multimedia.save, { id });
  await convex.action(api.multimedia.move, { id, bucket: 'public' });
  const file = await convex.query(api.multimedia.get, { id });
  return file!.url;
}

export const resources = defineSection({
  name: 'resource',
  list: ({ convex }) => listPages((paginationOpts) => convex.query(api.resources.browse, { search: '', paginationOpts })),
  get: ({ convex }, id) => convex.query(api.resources.get, { id }),
  toRow: (resource, { timeZone }) => ({
    id: resource._id,
    name: resource.name,
    date: formatDate(resource.updated, timeZone),
    slug: resource.slug,
    thumbnail: resource.thumbnail || undefined,
    note: resource.note || undefined,
    starred: resource.starred,
    published: resource.published
  }),
  read: async ({ convex }, resource) => ({ blocks: await convex.query(api.texts.read, { id: resource._id }) }),
  create: {
    input: fields
      .partial()
      .required({ name: true })
      .extend({ markdown: z.string().describe('Whole text, without repeating the name as a title') }),
    isSensitive: isPrivate,
    async run(ctx, { thumbnail, markdown, ...data }) {
      const image = await publishThumbnail(ctx, thumbnail);
      const id = await ctx.convex.mutation(api.resources.create, { note: '', slug: '', starred: false, published: false, ...data, thumbnail: image ?? '' });
      if (markdown) await ctx.convex.mutation(api.texts.write, { id, markdown });
      return id;
    }
  },
  update: {
    input: fields.partial(),
    isSensitive: isPrivate,
    async run(ctx, resource, { thumbnail, ...data }) {
      await ctx.convex.mutation(api.resources.update, { id: resource._id, ...data, thumbnail: await publishThumbnail(ctx, thumbnail) });
    }
  },
  remove: ({ convex }, resource) => convex.mutation(api.resources.remove, { id: resource._id })
});

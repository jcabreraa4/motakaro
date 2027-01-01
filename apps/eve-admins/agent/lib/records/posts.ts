import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { PostData } from '@workspace/backend/schema';
import { posts as shared } from '@workspace/records/sections/posts';
import { parseDate } from '@workspace/records/utils/dates';
import { localDate, recordId } from '@workspace/records/utils/fields';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

import { hasRead, unreadReason } from '@/agent/lib/drafts';
import { listEverywhere } from '@/agent/lib/records/list-everywhere';

const fields = z.object({
  name: z.string().describe('Only for the app, it is not published'),
  content: z.string().describe('Plain text without markdown, up to 3000 characters in LinkedIn and 280 in X'),
  twitterContent: z.string().describe('Shorter text only for X, when content does not fit'),
  twitterThread: z.array(z.string()).describe('Only for a thread in X: the posts after the first one, in order, up to 280 characters each. The first one is the text above'),
  accountIds: z.array(recordId('accounts')).describe('Where it is published, only accounts of the same organization'),
  fileIds: z.array(recordId('multimedia')).describe('Images, a video or a PDF, in their order'),
  note: z.string().describe('Internal, the client does not see it'),
  starred: z.boolean(),
  clientVisible: z.boolean().describe('The client sees the post')
});

export const posts = defineSection({
  name: shared.name,
  hasSearch: shared.hasSearch,
  list: (ctx, { organizationId, search = '' }) => listEverywhere(ctx, organizationId, (organizationId) => listPages(ctx, (paginationOpts) => ctx.convex.query(api.posts.browse, { search, organizationId, paginationOpts }))),
  async get({ convex }, id) {
    const post = await convex.query(api.posts.get, { id });
    return post && { ...post, published: post.status !== 'draft' && post.status !== 'failed' }; // Changes Unschedule It
  },
  toRow: (post: PostData, ctx) => ({
    ...shared.toRow(post, ctx),
    organization: post.organizationId ? ctx.names[post.organizationId] : 'Motakaro',
    note: post.note || undefined,
    starred: post.starred,
    clientVisible: post.clientVisible
  }),
  read: shared.read,
  create: {
    input: fields.partial().extend({ organizationId: recordId('organizations').nullable().describe('Null only for the ones of Motakaro') }),
    run: ({ convex }, { organizationId, ...data }) => convex.mutation(api.posts.create, { name: '', note: '', starred: false, clientVisible: false, ...data, organizationId: organizationId ?? undefined })
  },
  update: {
    input: fields.partial().extend({
      publishAt: z
        .union([z.literal('now'), localDate])
        .nullable()
        .optional()
        .describe('Only when they ask to publish or schedule it and have read its text in the chat, and null cancels the scheduled one. Changes in the text, the files or the accounts of a scheduled post return it to a draft, so send its date again')
    }),
    isSensitive: ({ publishAt }) => publishAt !== undefined,
    toPrompt({ publishAt }) {
      if (publishAt === null) return 'Cancel this scheduled post?';
      return publishAt && (publishAt === 'now' ? 'Publish this post now?' : 'Schedule this post?');
    },
    async run({ convex, timeZone, session }, post, { publishAt, ...data }) {
      // Check Text
      const { content, twitterContent = '', twitterThread = [] } = { ...post, ...data };
      if (publishAt && !hasRead({ session }, [content, twitterContent, ...twitterThread])) throw new Error(unreadReason);

      // Check Date
      const date = publishAt && publishAt !== 'now' ? parseDate(publishAt, timeZone) : undefined;
      if (date && date < Date.now()) throw new Error('This date is in the past, check the year');

      // Update Post
      if (Object.keys(data).length) await convex.mutation(api.posts.update, { id: post._id, ...data });
      if (publishAt === null) await convex.mutation(api.posts.cancel, { id: post._id });
      if (!publishAt) return;

      // Publish Post
      await convex.action(api.posts.publish, { id: post._id, date });
      if (!date) return 'Publishing, the card shows the result in a few seconds';
    }
  },
  remove: ({ convex }, post) => convex.mutation(api.posts.remove, { id: post._id })
});

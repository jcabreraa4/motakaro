import { api } from '@workspace/backend/_generated/api';
import type { ClientPost } from '@workspace/backend/schema';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

const maxExcerpt = 200; // The Whole Text Is in Read

// Shared by Both Agents, Clients Only Read the Visible Ones
export const posts = defineSection({
  name: 'post',
  hasSearch: true,
  list: ({ convex }, { search = '' }) => listPages((paginationOpts) => convex.query(api.posts.clientBrowse, { search, paginationOpts })),
  get: ({ convex }, id) => convex.query(api.posts.clientGet, { id }),
  toRow: (post: ClientPost, { timeZone }) => ({
    id: post._id,
    name: post.name,
    date: post.date ? formatDate(post.date, timeZone) : undefined,
    status: post.status,
    excerpt: post.content.slice(0, maxExcerpt),
    accounts: post.accounts.map(({ platform, name }) => `${name} (${platform})`)
  }),
  read: async (_, { content, twitterContent, accounts, files, results }) => ({
    content,
    twitterContent,
    accounts: accounts.map(({ _id, platform, name, status }) => ({ id: _id, platform, name, status, result: results.find(({ accountId }) => accountId === _id) })),
    files: files.map(({ _id, name, type }) => ({ id: _id, name, type }))
  })
});

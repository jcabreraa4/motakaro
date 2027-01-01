import { ConvexError, type Infer, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import { type MutationCtx, type QueryCtx, internalAction, internalQuery } from './_generated/server';
import { attachFile, detachFile, detachFiles } from './attachments';
import { adminAction, adminMutation, adminQuery, clientQuery, internalMutation } from './functions';
import { type Post, type PostData, postsResult, postsStatus } from './schema';
import { obtainFileUrl } from './services/buckets';
import { type ZernioPost, zernio } from './services/zernio';
import { canOpenFile } from './utils/access';
import { createNotification } from './utils/notifier';
import { emptyPage, getPage, mapPage, pageArgs } from './utils/pages';
import { getClientRecord, getRecord, pickFields, verifyRecord } from './utils/records';

const maxPublish = 30 * 60 * 1000;

type PostsResult = Infer<typeof postsResult>;

// Dates of a Month
const datesRange = v.object({ from: v.number(), to: v.number() });

// What Is Published
const contentArgs = {
  content: v.optional(v.string()),
  twitterContent: v.optional(v.string()),
  twitterThread: v.optional(v.array(v.string())),
  accountIds: v.optional(v.array(v.id('accounts'))),
  fileIds: v.optional(v.array(v.id('multimedia')))
};

// With Accounts and Files
async function toPostData(ctx: QueryCtx, post: Post): Promise<PostData> {
  const accounts = await Promise.all(post.accountIds.map((id) => ctx.db.get(id)));
  const files = (await Promise.all(post.fileIds.map((id) => ctx.db.get(id)))).filter((file) => file !== null);
  return {
    ...post,
    accounts: accounts.filter((account) => account !== null),
    files: await Promise.all(files.map(async (file) => ({ _id: file._id, name: file.name, type: file.type, url: await obtainFileUrl(file) })))
  };
}

// Fields for Clients
async function toClient(ctx: QueryCtx, post: Post) {
  const data = await toPostData(ctx, post);
  const results = data.results.map((result) => pickFields(result, ['accountId', 'published', 'url']));
  return { ...pickFields(data, ['_id', '_creationTime', 'name', 'content', 'twitterContent', 'twitterThread', 'status', 'date', 'accounts', 'files', 'updated']), results };
}

export type ClientPost = Awaited<ReturnType<typeof toClient>>;

// Only Its Organization
async function verifyAccounts(ctx: MutationCtx, accountIds: Id<'accounts'>[], organizationId?: Id<'organizations'>) {
  const accounts = await Promise.all(accountIds.map((id) => ctx.db.get(id)));
  if (accounts.some((account) => account?.organizationId !== organizationId || !account)) throw new ConvexError('Account not found');
}

async function setFiles(ctx: MutationCtx, id: Id<'posts'>, fileIds: Id<'multimedia'>[], previous: Id<'multimedia'>[] = []) {
  // Attach Files
  for (const fileId of fileIds) {
    const file = await ctx.db.get(fileId);
    if (!file || !(await canOpenFile(ctx, file))) throw new ConvexError('File not found');
    await attachFile(ctx, fileId, id);
  }

  // Detach Files
  for (const fileId of previous.filter((fileId) => !fileIds.includes(fileId))) await detachFile(ctx, fileId, id);
}

async function toMediaItem(file: Doc<'multimedia'> | null) {
  const url = file && (await obtainFileUrl(file));
  const type = file?.type === 'image/gif' ? 'gif' : file?.kind === 'pdf' ? 'document' : file?.kind;
  if (!url || (type !== 'image' && type !== 'gif' && type !== 'video' && type !== 'document')) throw new ConvexError('File not supported.');
  return { type, url, title: file.name } as const;
}

// One Result per Account
async function savePost(ctx: MutationCtx, post: Post, changes: PostsResult[]) {
  // Update Post
  const accounts = (await Promise.all(post.accountIds.map((id) => ctx.db.get(id)))).filter((account) => account !== null);
  const previous = post.results.filter(({ accountId, published }) => published || accounts.some(({ _id }) => _id === accountId)); // Without Removed Failures
  const results = [...previous.filter(({ accountId }) => !changes.some((change) => change.accountId === accountId)), ...changes];
  const status = results.every(({ published }) => published) ? 'published' : 'failed';
  await ctx.db.patch(post._id, { results, status, updated: Date.now() });

  // Notify Failure
  if (status === 'failed') {
    const organization = post.organizationId && (await ctx.db.get(post.organizationId));
    await createNotification(ctx, {
      name: 'Post Failed',
      content: `${post.name || 'Untitled Post'} was not published in every account.`,
      link: `/${organization?.slug ?? 'motakaro'}/posts/${post._id}`,
      starred: true
    });
  }
}

export const browse = adminQuery({
  args: {
    ...pageArgs,
    status: v.optional(postsStatus),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { status, organizationId, ...args }) => {
    // Return Posts
    const posts = await getPage(ctx, 'posts', args, { scope: { organizationId }, filter: { status } });
    return await mapPage(posts, (post) => toPostData(ctx, post));
  }
});

// The Ones of the Calendar
export const list = adminQuery({
  args: {
    range: datesRange,
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { range, organizationId }) => {
    // Return Posts
    const posts = await ctx.db
      .query('posts')
      .withIndex('by_organizationId_date', (q) => q.eq('organizationId', organizationId).gte('date', range.from).lt('date', range.to))
      .collect();
    return await Promise.all(posts.map((post) => toPostData(ctx, post)));
  }
});

export const get = adminQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Post
    const post = await getRecord(ctx, 'posts', args.id);

    // Return Post
    return post && (await toPostData(ctx, post));
  }
});

export const create = adminMutation({
  args: {
    ...contentArgs,
    name: v.string(),
    note: v.string(),
    starred: v.boolean(),
    clientVisible: v.boolean(),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { content = '', accountIds = [], fileIds = [], ...args }) => {
    // Verify Accounts
    await verifyAccounts(ctx, accountIds, args.organizationId);

    // Create Post
    const id = await ctx.db.insert('posts', { ...args, content, accountIds, fileIds, status: 'draft', results: [], updated: Date.now() });
    await setFiles(ctx, id, fileIds);
    return id;
  }
});

// Networks Keep Theirs
export const remove = adminMutation({
  args: {
    id: v.id('posts')
  },
  handler: async (ctx, args) => {
    // Verify Post
    const post = await verifyRecord(ctx, 'posts', args.id);
    if (post.status === 'publishing') throw new ConvexError('Post is being published.');

    // Remove Post
    await detachFiles(ctx, args.id);
    await ctx.db.delete(args.id);
  }
});

export const update = adminMutation({
  args: {
    ...contentArgs,
    id: v.id('posts'),
    name: v.optional(v.string()),
    note: v.optional(v.string()),
    starred: v.optional(v.boolean()),
    clientVisible: v.optional(v.boolean())
  },
  handler: async (ctx, { id, ...args }) => {
    // Verify Post
    const post = await verifyRecord(ctx, 'posts', id);
    const isChanged = Object.keys(contentArgs).some((name) => args[name as keyof typeof contentArgs] !== undefined);
    if (isChanged && (post.status === 'publishing' || post.status === 'published')) throw new ConvexError('Post already published.');

    // Update Content
    if (args.accountIds) await verifyAccounts(ctx, args.accountIds, post.organizationId);
    if (args.fileIds) await setFiles(ctx, id, args.fileIds, post.fileIds);

    // Update and Unschedule Post
    const status = isChanged && post.status === 'scheduled' ? 'draft' : post.status;
    await ctx.db.patch(id, { ...args, status, updated: Date.now() });
  }
});

// Now Without a Date
export const publish = adminAction({
  args: {
    id: v.id('posts'),
    date: v.optional(v.number())
  },
  handler: async (ctx, { id, date = Date.now() }) => {
    // Check Network Rules
    const body: ZernioPost = await ctx.runQuery(internal.posts.internalPrepare, { id });
    const { issues } = await zernio.posts.validatePost({ body });
    const issue = issues.find(({ severity }) => severity === 'error');
    if (issue) throw new ConvexError(issue.message);

    // Schedule Post
    await ctx.runMutation(internal.posts.internalSchedule, { id, date });
  }
});

// Goes Back to a Draft
export const cancel = adminMutation({
  args: {
    id: v.id('posts')
  },
  handler: async (ctx, args) => {
    // Verify Post
    const post = await verifyRecord(ctx, 'posts', args.id);
    if (post.status !== 'scheduled') throw new ConvexError('Post not scheduled.');

    // Update Post
    await ctx.db.patch(args.id, { status: 'draft', updated: Date.now() });
  }
});

// Client Functions

export const clientBrowse = clientQuery({
  args: {
    ...pageArgs,
    status: v.optional(postsStatus)
  },
  handler: async (ctx, { status, ...args }) => {
    if (!ctx.organization) return emptyPage;

    // Return Posts
    const posts = await getPage(ctx, 'posts', args, { scope: { organizationId: ctx.organization._id, clientVisible: true }, filter: { status }, order: 'date' });
    return await mapPage(posts, (post) => toClient(ctx, post));
  }
});

export const clientList = clientQuery({
  args: {
    range: datesRange
  },
  handler: async (ctx, { range }) => {
    const { organization } = ctx;
    if (!organization) return null;

    // Return Posts
    const posts = await ctx.db
      .query('posts')
      .withIndex('by_organizationId_clientVisible_date', (q) => q.eq('organizationId', organization._id).eq('clientVisible', true).gte('date', range.from).lt('date', range.to))
      .collect();
    return await Promise.all(posts.map((post) => toClient(ctx, post)));
  }
});

export const clientGet = clientQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Obtain Post
    const post = await getClientRecord(ctx, 'posts', args.id);

    // Return Post
    return post && (await toClient(ctx, post));
  }
});

// Internal Queries

// Only Unpublished Accounts
export const internalPrepare = internalQuery({
  args: {
    id: v.id('posts')
  },
  handler: async (ctx, args): Promise<ZernioPost> => {
    // Obtain Post
    const post = await verifyRecord(ctx, 'posts', args.id);

    // Obtain Accounts
    const accountIds = post.accountIds.filter((id) => !post.results.some(({ accountId, published }) => accountId === id && published));
    const accounts = (await Promise.all(accountIds.map((id) => ctx.db.get(id)))).filter((account) => account !== null);
    if (!accounts.length) throw new ConvexError('No accounts selected.');
    if (accounts.some(({ status }) => status === 'disconnected')) throw new ConvexError('Account disconnected.');

    // Obtain Options of X
    const mediaItems = await Promise.all(post.fileIds.map(async (id) => toMediaItem(await ctx.db.get(id))));
    const thread = (post.twitterThread ?? []).filter((content) => content.trim());
    const options = {
      ...(post.twitterContent ? { customContent: post.twitterContent } : {}),
      ...(thread.length ? { platformOptions: { threadItems: [{ content: post.twitterContent || post.content, mediaItems }, ...thread.map((content) => ({ content }))] } } : {})
    };

    // Return Post of Zernio
    return {
      externalId: post._id,
      content: post.content,
      mediaItems,
      platforms: accounts.map(({ platform, zernioId }) => (platform === 'twitter' ? { platform, accountId: zernioId, ...options } : { platform, accountId: zernioId }))
    };
  }
});

// Internal Mutations

export const internalSchedule = internalMutation({
  args: {
    id: v.id('posts'),
    date: v.number()
  },
  handler: async (ctx, args) => {
    // Verify Post
    const post = await verifyRecord(ctx, 'posts', args.id);
    if (post.status === 'publishing' || post.status === 'published') throw new ConvexError('Post already published.');

    // Schedule Post
    await ctx.db.patch(args.id, { status: 'scheduled', date: args.date, updated: Date.now() });
    await ctx.scheduler.runAt(args.date, internal.posts.internalPublish, args);
  }
});

export const internalPublish = internalMutation({
  args: {
    id: v.id('posts'),
    date: v.number()
  },
  handler: async (ctx, args) => {
    // Check Post
    const post = await ctx.db.get(args.id);
    if (post?.status !== 'scheduled' || post.date !== args.date) return; // Moved, Cancelled or Removed

    // Publish Post
    await ctx.db.patch(args.id, { status: 'publishing', updated: Date.now() });
    await ctx.scheduler.runAfter(0, internal.posts.internalSend, args);
    await ctx.scheduler.runAfter(maxPublish, internal.posts.internalFail, { ...args, error: 'No answer arrived. Check the account first.' });
  }
});

// Result Comes by Webhook
export const internalSend = internalAction({
  args: {
    id: v.id('posts'),
    date: v.number()
  },
  handler: async (ctx, { id, date }) => {
    try {
      const body: ZernioPost = await ctx.runQuery(internal.posts.internalPrepare, { id });
      await zernio.posts.createPost({ body: { ...body, publishNow: true }, idempotencyKey: `${id}:${date}` });
    } catch (error) {
      const reason = error instanceof ConvexError ? String(error.data) : error instanceof Error ? error.message : 'Unknown error';
      await ctx.runMutation(internal.posts.internalFail, { id, date, error: reason });
    }
  }
});

export const internalFinish = internalMutation({
  args: {
    id: v.string(),
    results: v.array(v.object({ zernioId: v.string(), published: v.boolean(), url: v.optional(v.string()), error: v.optional(v.string()) }))
  },
  handler: async (ctx, args) => {
    // Obtain Post
    const post = await getRecord(ctx, 'posts', args.id);
    if (!post) return; // Removed or from Another Place

    // Obtain Results
    const results = await Promise.all(
      args.results.map(async ({ zernioId, ...result }) => {
        const account = await ctx.db
          .query('accounts')
          .withIndex('by_zernioId', (q) => q.eq('zernioId', zernioId))
          .first();
        return account ? [{ ...result, accountId: account._id }] : [];
      })
    );

    // Save Results
    await savePost(ctx, post, results.flat());
  }
});

// Without Answer
export const internalFail = internalMutation({
  args: {
    id: v.id('posts'),
    date: v.number(),
    error: v.string()
  },
  handler: async (ctx, { id, date, error }) => {
    // Check Post
    const post = await ctx.db.get(id);
    if (post?.status !== 'publishing' || post.date !== date) return; // Finished or Published Again

    // Save Results
    const pending = post.accountIds.filter((accountId) => !post.results.some((result) => result.accountId === accountId && result.published));
    await savePost(
      ctx,
      post,
      pending.map((accountId) => ({ accountId, published: false, error }))
    );
  }
});

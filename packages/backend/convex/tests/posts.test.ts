import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { env } from '../_generated/server';
import { asAdmin, asClient, createTestBackend, testEnv } from './test.setup';
import type { TestBackend } from './test.setup';

// Posts Fixtures

async function seedPosts(t: TestBackend) {
  return await t.run(async (ctx) => {
    // Create Organizations
    const [organizationId, otherId] = await Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 })));

    // Create Client
    const clientId = await ctx.db.insert('clients', { clerkId: 'client_123', email: 'grace@example.com', name: 'Grace', surname: 'Hopper', avatar: '', onboarded: true, starred: false, updated: 1 });
    await ctx.db.insert('memberships', { role: 'org:member', clientId, organizationId: organizationId!, updated: 1 });

    // Create Accounts
    const account = { username: 'user', avatar: '', status: 'connected', updated: 1 } as const;
    const linkedin = await ctx.db.insert('accounts', { ...account, zernioId: 'linkedin_a', platform: 'linkedin', name: 'Page', organizationId });
    const twitter = await ctx.db.insert('accounts', { ...account, zernioId: 'twitter_a', platform: 'twitter', name: 'Profile', organizationId });
    const foreign = await ctx.db.insert('accounts', { ...account, zernioId: 'linkedin_b', platform: 'linkedin', name: 'Other', organizationId: otherId });

    // Create File
    const fileId = await ctx.db.insert('multimedia', { name: 'Photo', note: '', key: 'photo', bucket: 'private', type: 'image/png', kind: 'image', size: 100, starred: false, updated: 1, clientVisible: false, clientStarred: false, organizationId });
    await ctx.db.insert('attachments', { target: 'library', multimediaId: fileId, updated: 1 });

    // Return Ids
    return { organizationId: organizationId!, otherId: otherId!, linkedin, twitter, foreign, fileId };
  });
}

// Zernio Mock

const zernio = vi.fn<(path: string, body: Record<string, unknown> | undefined, headers: Headers) => unknown>();
const sent = (path: string) => zernio.mock.calls.filter(([call]) => call === path).map(([, body]) => body!);

beforeEach(() => {
  vi.useFakeTimers({ now: Date.parse('2027-01-04T09:00:00.000Z') });
  zernio.mockReset().mockImplementation((path) => (path === 'POST /posts/validations' ? { valid: true, issues: [], destinations: [] } : {}));
  vi.stubGlobal('fetch', async (input: string | URL | Request, init?: RequestInit) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    const text = await request.text();
    return Response.json(zernio(`${request.method} ${url.pathname.replace('/v2', '')}${url.search}`, text ? JSON.parse(text) : undefined, request.headers));
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function sendEvent(t: TestBackend, type: string, id: string, secret = testEnv.ZERNIO_WEBHOOK_SECRET) {
  const body = JSON.stringify({ type, data: { object: { id } } });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const raw = Uint8Array.from(atob(secret.replace('whsec_', '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`evt_123.${timestamp}.${body}`));
  const headers = { 'webhook-id': 'evt_123', 'webhook-timestamp': timestamp, 'webhook-signature': `v1,${btoa(String.fromCharCode(...new Uint8Array(signature)))}` };
  return await t.fetch('/zernio-sync', { method: 'POST', headers, body });
}

// Post and Its Sending
async function runScheduled(t: TestBackend, time = 0) {
  // Time Passes between Steps
  for (const wait of [time, 10, 10]) {
    vi.advanceTimersByTime(wait);
    await t.finishInProgressScheduledFunctions();
  }
}

// Results per Account
function mockResult(externalId: string, results: Record<string, string | null>) {
  const platforms = Object.entries(results).map(([accountId, error]) => ({ accountId, status: error ? 'failed' : 'published', platformPostUrl: error ? null : `https://example.com/${accountId}`, error: error ? { message: error } : null }));
  zernio.mockImplementation((path) => (path === 'GET /posts/zernio_post' ? { externalId, platforms } : { valid: true, issues: [], destinations: [] }));
}

// Posts Tests

describe('Convex accounts', () => {
  test('connects an account only to the organization of the client', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, otherId } = await seedPosts(t);

    // Connect Account
    zernio.mockImplementation((path) => (path.startsWith('GET /profiles') ? { data: [] } : path === 'POST /profiles' ? { id: 'profile_a' } : { authUrl: 'https://login.example.com' }));
    await expect(asClient(t).action(api.accounts.connect, { platform: 'linkedin', organizationId: otherId })).resolves.toBe('https://login.example.com');
    expect(sent('POST /profiles')).toEqual([{ name: `org_a-${organizationId}`, externalId: organizationId }]);
    expect(sent('POST /connections')).toEqual([expect.objectContaining({ platform: 'linkedin', profileId: 'profile_a', scopes: ['posting', 'analytics', 'comments'] })]);

    // Send Webhooks
    for (const [id, externalId] of [
      ['client', organizationId],
      ['internal', `motakaro-${env.CONVEX_SITE_URL}`],
      ['deployment', 'motakaro-https://other.convex.site'],
      ['unknown', 'other_app']
    ]) {
      zernio.mockImplementation(() => ({ id, platform: 'linkedin', username: id, displayName: null, profilePicture: null, profile: { externalId } }));
      expect((await sendEvent(t, 'account.connected', id!)).status).toBe(200);
    }

    // Verify Accounts
    const accounts = await t.run((ctx) => ctx.db.query('accounts').collect());
    expect(accounts.slice(3).map(({ zernioId, organizationId }) => [zernioId, organizationId])).toEqual([
      ['client', organizationId],
      ['internal', undefined]
    ]);
    expect((await asClient(t).query(api.accounts.list, {}))?.map(({ zernioId }) => zernioId)).toEqual(['linkedin_a', 'twitter_a', 'client']);
  });

  test('keeps the accounts of other organizations closed', async () => {
    // Create Backend
    const t = createTestBackend();
    const { linkedin, foreign } = await seedPosts(t);

    // Remove Accounts
    await expect(asClient(t).action(api.accounts.remove, { id: foreign })).rejects.toThrow('Account not found');
    expect(zernio).not.toHaveBeenCalled();
    await asClient(t).action(api.accounts.remove, { id: linkedin });
    expect(sent('DELETE /accounts/linkedin_a')).toHaveLength(1);

    // Send Webhooks
    expect((await sendEvent(t, 'account.disconnected', 'linkedin_b', 'whsec_b3RoZXI=')).status).toBe(401);
    for (const id of ['linkedin_a', 'linkedin_b', 'linkedin_b']) expect((await sendEvent(t, 'account.disconnected', id)).status).toBe(200);

    // Verify Accounts
    const accounts = await t.run((ctx) => ctx.db.query('accounts').collect());
    expect(accounts.map(({ zernioId, status }) => [zernioId, status])).toEqual([
      ['twitter_a', 'connected'],
      ['linkedin_b', 'disconnected']
    ]);
    await expect(t.run(async (ctx) => (await ctx.db.query('notifications').collect()).length)).resolves.toBe(2);
  });
});

describe('Convex posts', () => {
  test('publishes a scheduled post and only repeats the accounts that failed', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, linkedin, twitter, fileId } = await seedPosts(t);
    const admin = asAdmin(t);

    // Schedule Post
    const id = await admin.mutation(api.posts.create, { name: 'Launch', note: '', content: 'Long text', twitterContent: 'Short text', accountIds: [linkedin, twitter], fileIds: [fileId], starred: false, clientVisible: false, organizationId });
    const date = Date.now() + 60 * 60 * 1000;
    await admin.action(api.posts.publish, { id, date });
    expect(sent('POST /posts')).toEqual([]);
    await expect(admin.query(api.posts.list, { range: { from: date, to: date + 1 }, organizationId })).resolves.toMatchObject([{ _id: id, status: 'scheduled' }]);

    // Publish Post
    await runScheduled(t, 60 * 60 * 1000);
    expect(sent('POST /posts')).toEqual([
      {
        externalId: id,
        content: 'Long text',
        publishNow: true,
        mediaItems: [{ type: 'image', title: 'Photo', url: expect.stringContaining('photo') }],
        platforms: [
          { platform: 'linkedin', accountId: 'linkedin_a' },
          { platform: 'twitter', accountId: 'twitter_a', customContent: 'Short text' }
        ]
      }
    ]);
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'publishing' });
    await expect(admin.mutation(api.posts.update, { id, content: 'Changed' })).rejects.toThrow('already published');

    // Finish with a Failure
    mockResult(id, { linkedin_a: null, twitter_a: 'Too long' });
    expect((await sendEvent(t, 'post.partial', 'zernio_post')).status).toBe(200);
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({
      status: 'failed',
      results: [
        { accountId: linkedin, published: true, url: 'https://example.com/linkedin_a' },
        { accountId: twitter, published: false, error: 'Too long' }
      ]
    });

    // Publish Again
    await admin.mutation(api.posts.update, { id, twitterContent: 'Shorter' });
    await admin.action(api.posts.publish, { id });
    await runScheduled(t);
    expect(sent('POST /posts')[1]).toMatchObject({ platforms: [{ platform: 'twitter', accountId: 'twitter_a', customContent: 'Shorter' }] });
    mockResult(id, { twitter_a: null });
    await sendEvent(t, 'post.published', 'zernio_post');
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'published' });
    await expect(admin.action(api.posts.publish, { id })).rejects.toThrow('No accounts selected');
  });

  test('publishes a thread only in X', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, linkedin, twitter, fileId } = await seedPosts(t);
    const admin = asAdmin(t);

    // Publish Post
    const id = await admin.mutation(api.posts.create, { name: 'Launch', note: '', content: 'Text', twitterThread: ['Second', ' ', 'Third'], accountIds: [linkedin, twitter], fileIds: [fileId], starred: false, clientVisible: false, organizationId });
    await admin.action(api.posts.publish, { id });
    await runScheduled(t);

    // Verify Platforms
    const mediaItems = [expect.objectContaining({ title: 'Photo' })];
    expect(sent('POST /posts')).toMatchObject([{ content: 'Text', mediaItems }]);
    expect((sent('POST /posts')[0] as { platforms: object[] }).platforms).toEqual([
      { platform: 'linkedin', accountId: 'linkedin_a' },
      { platform: 'twitter', accountId: 'twitter_a', platformOptions: { threadItems: [{ content: 'Text', mediaItems }, { content: 'Second' }, { content: 'Third' }] } }
    ]);
  });

  test('forgets the failure of an account that was changed for another', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, linkedin, twitter } = await seedPosts(t);
    const admin = asAdmin(t);

    // Publish Post
    const id = await admin.mutation(api.posts.create, { name: 'Launch', note: '', content: 'Text', accountIds: [linkedin], fileIds: [], starred: false, clientVisible: false, organizationId });
    await admin.action(api.posts.publish, { id });
    await runScheduled(t);
    mockResult(id, { linkedin_a: 'Rejected' });
    await sendEvent(t, 'post.failed', 'zernio_post');
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'failed' });
    await expect(t.run((ctx) => ctx.db.query('notifications').collect())).resolves.toMatchObject([{ name: 'Post Failed', link: `/org_a/posts/${id}` }]);

    // Change Account
    await admin.mutation(api.posts.update, { id, accountIds: [twitter] });
    await admin.action(api.posts.publish, { id });
    await runScheduled(t);
    mockResult(id, { twitter_a: null });
    await sendEvent(t, 'post.published', 'zernio_post');
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'published', results: [{ accountId: twitter, published: true }] });

    // Delete Account
    const other = await admin.mutation(api.posts.create, { name: '', note: '', content: 'Text', accountIds: [linkedin, twitter], starred: false, clientVisible: false, organizationId });
    await admin.action(api.posts.publish, { id: other });
    await runScheduled(t);
    mockResult(other, { linkedin_a: 'No permission', twitter_a: 'No balance' });
    await sendEvent(t, 'post.failed', 'zernio_post');
    await t.run((ctx) => ctx.db.delete(linkedin));
    await admin.action(api.posts.publish, { id: other });
    await runScheduled(t);
    mockResult(other, { twitter_a: null });
    await sendEvent(t, 'post.published', 'zernio_post');
    await expect(admin.query(api.posts.get, { id: other })).resolves.toMatchObject({ status: 'published' });
  });

  test('fails when the answer never arrives, unless it is published again', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, linkedin } = await seedPosts(t);
    const admin = asAdmin(t);
    const id = await admin.mutation(api.posts.create, { name: '', note: '', content: 'Text', accountIds: [linkedin], starred: false, clientVisible: false, organizationId });
    const getStatus = async () => (await admin.query(api.posts.get, { id }))?.status;

    // Publish Twice
    await admin.action(api.posts.publish, { id });
    await runScheduled(t);
    mockResult(id, { linkedin_a: 'No balance' });
    await sendEvent(t, 'post.failed', 'zernio_post');
    await runScheduled(t, 20 * 60 * 1000);
    await admin.action(api.posts.publish, { id });
    await runScheduled(t);

    // Verify Expirations
    await runScheduled(t, 15 * 60 * 1000);
    expect(await getStatus()).toBe('publishing');
    await runScheduled(t, 15 * 60 * 1000);
    expect(await getStatus()).toBe('failed');

    // Accept Late Answer
    mockResult(id, { linkedin_a: null });
    await sendEvent(t, 'post.published', 'zernio_post');
    expect(await getStatus()).toBe('published');
  });

  test('does not publish what is cancelled, moved, changed or not allowed', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, linkedin, foreign } = await seedPosts(t);
    const admin = asAdmin(t);
    const fields = { name: '', note: '', content: 'Text', starred: false, clientVisible: false, organizationId };

    // Verify Accounts
    await expect(admin.mutation(api.posts.create, { ...fields, accountIds: [foreign] })).rejects.toThrow('Account not found');
    const id = await admin.mutation(api.posts.create, { ...fields, accountIds: [linkedin] });
    await expect(admin.mutation(api.posts.update, { id, accountIds: [foreign] })).rejects.toThrow('Account not found');

    // Verify Rules
    zernio.mockImplementationOnce(() => ({ valid: false, issues: [{ severity: 'error', message: 'Text is too long' }], destinations: [] }));
    await expect(admin.action(api.posts.publish, { id })).rejects.toThrow('Text is too long');
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'draft' });

    // Move, Change and Cancel
    const [first, second] = [Date.now() + 1000, Date.now() + 5000];
    await admin.action(api.posts.publish, { id, date: first });
    await admin.action(api.posts.publish, { id, date: second });
    vi.advanceTimersByTime(2000);
    await t.finishInProgressScheduledFunctions();
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'scheduled', date: second });
    await admin.mutation(api.posts.update, { id, note: 'Internal' });
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'scheduled' });
    await admin.mutation(api.posts.update, { id, content: 'Changed' });
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'draft' });
    await admin.action(api.posts.publish, { id, date: second });
    await admin.mutation(api.posts.cancel, { id });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(sent('POST /posts')).toEqual([]);
  });

  test('keeps the reason when it does not get to any account', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, linkedin } = await seedPosts(t);
    const admin = asAdmin(t);

    // Publish Post
    const id = await admin.mutation(api.posts.create, { name: '', note: '', content: 'Text', accountIds: [linkedin], starred: false, clientVisible: false, organizationId });
    await admin.action(api.posts.publish, { id });
    await t.run((ctx) => ctx.db.patch(linkedin, { status: 'disconnected' }));
    await runScheduled(t);

    // Verify Post
    await expect(admin.query(api.posts.get, { id })).resolves.toMatchObject({ status: 'failed', results: [{ accountId: linkedin, published: false, error: 'Account disconnected.' }] });
  });

  test('shows the client only the visible posts, without the note', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, otherId, linkedin, fileId } = await seedPosts(t);

    // Create Posts
    const create = (clientVisible: boolean, organizationId: typeof otherId) => asAdmin(t).mutation(api.posts.create, { name: '', note: 'Internal', content: '', fileIds: [fileId], starred: true, clientVisible, organizationId });
    const [visible, hidden, foreign] = [await create(true, organizationId), await create(false, organizationId), await create(true, otherId)];
    await t.run(async (ctx) => {
      for (const id of [visible, hidden, foreign]) await ctx.db.patch(id, { date: 5, results: [{ accountId: linkedin, published: false, error: 'No balance' }] });
    });

    // Verify Posts
    const posts = await asClient(t).query(api.posts.clientList, { range: { from: 0, to: 10 } });
    expect(posts?.map(({ _id }) => _id)).toEqual([visible]);
    expect(posts![0]).not.toHaveProperty('note');
    const { page } = await asClient(t).query(api.posts.clientBrowse, { search: '', paginationOpts: { numItems: 10, cursor: null } });
    expect(page).toMatchObject([{ _id: visible, files: [{ _id: fileId, url: expect.stringContaining('photo') }] }]);
    expect(page[0]).not.toHaveProperty('note');
    expect(page[0]!.results).toEqual([{ accountId: linkedin, published: false }]);
    await expect(asClient(t).query(api.posts.clientGet, { id: hidden })).resolves.toBeNull();
    await expect(asClient(t).query(api.posts.clientGet, { id: foreign })).resolves.toBeNull();
    await expect(asClient(t).action(api.posts.publish, { id: visible })).rejects.toThrow('Unauthorized');

    // Verify Files
    const open = () => asClient(t).query(api.multimedia.clientOpen, { id: fileId });
    await expect(open()).resolves.toContain('photo');
    await asAdmin(t).mutation(api.posts.remove, { id: visible });
    await expect(open()).resolves.toBeNull();
  });
});

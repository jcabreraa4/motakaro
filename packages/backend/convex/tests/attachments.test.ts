import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api, internal } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { buckets } from '../services/buckets';
import { asAdmin, asClient, createTestBackend, firstPage } from './test.setup';
import type { TestBackend } from './test.setup';

// Attachment Fixtures

async function seedOrganization(t: TestBackend, name: string) {
  return await t.run(async (ctx) => {
    const organizationId = await ctx.db.insert('organizations', { clerkId: name, name, slug: name, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 });
    const document = { name: 'Document', note: '', starred: false, updated: 1, clientStarred: false, organizationId };
    const visibleDocument = await ctx.db.insert('documents', { ...document, clientVisible: true });
    const hiddenDocument = await ctx.db.insert('documents', { ...document, clientVisible: false });
    return { organizationId, visibleDocument, hiddenDocument };
  });
}

async function createFile(t: TestBackend, organizationId?: Id<'organizations'>, bucket: 'public' | 'private' = 'private') {
  return await asAdmin(t).mutation(api.multimedia.create, { name: 'photo.png', key: crypto.randomUUID(), bucket, type: 'image/png', size: 100, organizationId });
}

function createEditor(user: ReturnType<typeof asAdmin>, id: Id<'documents'>) {
  let version = 0;
  return async (...files: Id<'multimedia'>[]) => {
    const content = JSON.stringify({ type: 'doc', content: files.map((file) => ({ type: 'image', attrs: { src: `/api/multimedia/${file}` } })) });
    await user.mutation(api.prosemirror.submitSnapshot, { id, version: ++version, content });
  };
}

function getTargets(t: TestBackend, id: Id<'multimedia'>) {
  return t.run(async (ctx) => {
    const attachments = await ctx.db.query('attachments').collect();
    return attachments.filter((attachment) => attachment.multimediaId === id).map((attachment) => attachment.target);
  });
}

// Attachment Tests

describe('Convex multimedia attachments', () => {
  // Mock R2 Requests
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout'] }));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('keeps a file until its last attachment is removed', async () => {
    // Create Backend
    const t = createTestBackend();
    const withAdmin = asAdmin(t);
    const { organizationId, visibleDocument, hiddenDocument } = await seedOrganization(t, 'org_a');
    const id = await createFile(t, organizationId);

    // Use File
    await createEditor(withAdmin, visibleDocument)(id);
    await createEditor(withAdmin, hiddenDocument)(id);
    await expect(getTargets(t, id)).resolves.toEqual(['library', visibleDocument, hiddenDocument]);

    // Remove from Library
    await withAdmin.mutation(api.multimedia.remove, { id });
    await expect(withAdmin.query(api.multimedia.browse, { ...firstPage, organizationId })).resolves.toMatchObject({ page: [] });
    await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toMatchObject({ _id: id });

    // Remove Documents
    await withAdmin.mutation(api.documents.remove, { id: visibleDocument });
    await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toMatchObject({ _id: id });
    await withAdmin.mutation(api.documents.remove, { id: hiddenDocument });
    await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toBeNull();
  });

  test('keeps a library file when its document is removed', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, visibleDocument } = await seedOrganization(t, 'org_a');
    const id = await createFile(t, organizationId);

    // Remove Document
    await createEditor(asAdmin(t), visibleDocument)(id);
    await asAdmin(t).mutation(api.documents.remove, { id: visibleDocument });
    await expect(asAdmin(t).query(api.multimedia.browse, { ...firstPage, organizationId })).resolves.toMatchObject({ page: [{ _id: id }] });
  });

  test('waits before detaching a file taken out of a document', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, visibleDocument } = await seedOrganization(t, 'org_a');
    const id = await createFile(t, organizationId);
    const edit = createEditor(asAdmin(t), visibleDocument);
    const args = { multimediaId: id, target: visibleDocument };

    // Undo Change
    await edit(id);
    await edit();
    await expect(getTargets(t, id)).resolves.toEqual(['library', visibleDocument]);
    await edit(id);
    await t.mutation(internal.attachments.internalDetach, args);
    await expect(getTargets(t, id)).resolves.toEqual(['library', visibleDocument]);

    // Keep Change
    await edit();
    await t.mutation(internal.attachments.internalDetach, args);
    await expect(getTargets(t, id)).resolves.toEqual(['library']);
  });

  test('opens a hidden file to clients only in their visible documents', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, visibleDocument, hiddenDocument } = await seedOrganization(t, 'org_a');
    await seedOrganization(t, 'org_b');
    const id = await createFile(t, organizationId);
    const withClient = asClient(t);

    // Use in Hidden Document
    await createEditor(asAdmin(t), hiddenDocument)(id);
    await expect(withClient.query(api.multimedia.clientOpen, { id })).resolves.toBeNull();

    // Use in Visible Document
    await createEditor(asAdmin(t), visibleDocument)(id);
    await expect(withClient.query(api.multimedia.clientOpen, { id })).resolves.toContain('https://');
    await expect(withClient.query(api.multimedia.clientGet, { id })).resolves.toBeNull();
    await expect(withClient.query(api.multimedia.clientBrowse, firstPage)).resolves.toMatchObject({ page: [] });
    await expect(asClient(t, 'client_456', 'org_b').query(api.multimedia.clientOpen, { id })).resolves.toBeNull();
    await expect(t.query(api.multimedia.clientOpen, { id })).resolves.toBeNull();
  });

  test('prevents a client from opening a foreign file by writing its link', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument } = await seedOrganization(t, 'org_a');
    const { organizationId: foreignId } = await seedOrganization(t, 'org_b');
    const id = await createFile(t, foreignId);

    // Write Link
    await createEditor(asClient(t), visibleDocument)(id);
    await expect(asClient(t).query(api.multimedia.clientOpen, { id })).resolves.toBeNull();
    await expect(getTargets(t, id)).resolves.toEqual(['library']);
  });

  test('closes public and client access when a used file leaves the library', async () => {
    // Create Backend
    const t = createTestBackend();
    const withAdmin = asAdmin(t);
    const { organizationId, hiddenDocument } = await seedOrganization(t, 'org_a');
    const id = await createFile(t, organizationId, 'public');
    await withAdmin.mutation(api.multimedia.update, { id, clientVisible: true });
    await createEditor(withAdmin, hiddenDocument)(id);

    // Fail Once
    const copy = vi.fn(async () => new Response('<CopyObjectResult/>')).mockImplementationOnce(async () => new Response('<Error/>', { status: 500 }));
    vi.stubGlobal('fetch', copy);
    vi.spyOn(buckets.private, 'syncMetadata').mockResolvedValue();

    // Remove from Library
    await asClient(t).mutation(api.multimedia.clientRemove, { id });
    await expect(asClient(t).query(api.multimedia.clientOpen, { id })).resolves.toBeNull();
    await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toMatchObject({ bucket: 'public' });

    // Verify Bucket
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(copy).toHaveBeenCalledTimes(2);
    await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toMatchObject({ bucket: 'private' });
  });

  test('keeps a file where it is when its copy fails', async () => {
    // Create Backend
    const t = createTestBackend();
    const withAdmin = asAdmin(t);
    const id = await createFile(t);

    // Verify Move
    for (const response of [new Response('<CopyObjectResult/>', { status: 500 }), new Response('<Error/>')]) {
      vi.stubGlobal('fetch', async () => response);
      await expect(withAdmin.action(api.multimedia.move, { id, bucket: 'public' })).rejects.toThrow('File not copied');
      await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toMatchObject({ bucket: 'private' });
    }
  });

  test('opens the files of a thread to its owner until it is removed', async () => {
    // Create Backend
    const t = createTestBackend();
    const owner = asAdmin(t);
    const member = asAdmin(t, 'admin_456');
    const thread = { sessionId: 'session_admin' };
    await owner.mutation(api.threads.upsert, { ...thread, name: 'Thread' });
    const target = (await owner.query(api.threads.get, thread))!._id;

    // Create File
    const file = { thread: target, name: 'photo.png', key: 'thread-file', type: 'image/png', size: 100 };
    await expect(member.mutation(api.multimedia.sharedAttach, file)).rejects.toThrow('Unauthorized');
    const id = await owner.mutation(api.multimedia.sharedAttach, file);
    await expect(owner.query(api.multimedia.browse, firstPage)).resolves.toMatchObject({ page: [] });

    // Share Thread
    await expect(owner.query(api.multimedia.get, { id })).resolves.toMatchObject({ _id: id });
    await expect(member.query(api.multimedia.get, { id })).resolves.toBeNull();
    await expect(member.mutation(api.multimedia.download, { id })).rejects.toThrow('File not found');
    await owner.mutation(api.threads.update, { ...thread, shared: true });
    await expect(member.query(api.multimedia.get, { id })).resolves.toMatchObject({ _id: id });

    // Remove Thread
    await owner.mutation(api.threads.remove, thread);
    await expect(t.run((ctx) => ctx.db.get(id))).resolves.toBeNull();
  });

  test('keeps the files that a client sends only in their thread', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId } = await seedOrganization(t, 'org_a');
    const { organizationId: otherId } = await seedOrganization(t, 'org_b');
    const withClient = asClient(t);
    await withClient.mutation(api.threads.upsert, { sessionId: 'session_client', name: 'Thread' });
    const thread = (await withClient.query(api.threads.get, { sessionId: 'session_client' }))!._id;

    // Send File
    const file = { thread, name: 'photo.png', type: 'image/png', size: 100 };
    const key = `${organizationId}/${crypto.randomUUID()}`;
    await expect(asClient(t, 'client_456', 'org_b').mutation(api.multimedia.sharedAttach, { ...file, key: `${otherId}/${crypto.randomUUID()}` })).rejects.toThrow('Unauthorized');
    await expect(withClient.mutation(api.multimedia.sharedAttach, { ...file, key: `${otherId}/${crypto.randomUUID()}` })).rejects.toThrow('Unauthorized');
    const id = await withClient.mutation(api.multimedia.sharedAttach, { ...file, key });

    // Open File
    await expect(withClient.query(api.multimedia.clientOpen, { id })).resolves.toContain('https://');
    await expect(withClient.query(api.multimedia.clientBrowse, firstPage)).resolves.toMatchObject({ page: [] });
    await expect(asClient(t, 'client_456').query(api.multimedia.clientOpen, { id })).resolves.toBeNull();
    await expect(asClient(t, 'client_456', 'org_b').query(api.multimedia.clientOpen, { id })).resolves.toBeNull();
  });

  test('saves a file of a thread in the library', async () => {
    // Create Backend
    const t = createTestBackend();
    const owner = asAdmin(t);
    const thread = { sessionId: 'session_admin' };
    await owner.mutation(api.threads.upsert, { ...thread, name: 'Thread' });
    const target = (await owner.query(api.threads.get, thread))!._id;
    const id = await owner.mutation(api.multimedia.sharedAttach, { thread: target, name: 'photo.png', key: 'thread-file', type: 'image/png', size: 100 });

    // Save File
    await expect(asAdmin(t, 'admin_456').mutation(api.multimedia.save, { id })).rejects.toThrow('File not found');
    await expect(owner.mutation(api.multimedia.save, { id })).resolves.toBe(true);
    await expect(owner.mutation(api.multimedia.save, { id })).resolves.toBe(false);

    // Keep File
    await owner.mutation(api.threads.remove, thread);
    await expect(owner.query(api.multimedia.browse, firstPage)).resolves.toMatchObject({ page: [{ _id: id }] });
  });

  test('keeps the files of a thread in its branches', async () => {
    // Create Backend
    const t = createTestBackend();
    const owner = asAdmin(t);
    const thread = { sessionId: 'session_admin' };
    const branch = { sessionId: 'session_branch' };
    await owner.mutation(api.threads.upsert, { ...thread, name: 'Thread' });
    const target = (await owner.query(api.threads.get, thread))!._id;
    const id = await owner.mutation(api.multimedia.sharedAttach, { thread: target, name: 'photo.png', key: 'thread-file', type: 'image/png', size: 100 });

    // Branch Thread
    await expect(asAdmin(t, 'admin_456').mutation(api.threads.upsert, { ...branch, name: 'Branch', source: thread.sessionId })).rejects.toThrow('Unauthorized');
    await owner.mutation(api.threads.upsert, { ...branch, name: 'Branch', source: thread.sessionId });

    // Saved First by the Agent
    await owner.mutation(api.threads.upsert, { sessionId: 'session_early', name: 'First Words' });
    await owner.mutation(api.threads.upsert, { sessionId: 'session_early', name: 'Early', source: thread.sessionId });
    await expect(owner.query(api.threads.get, { sessionId: 'session_early' })).resolves.toMatchObject({ name: 'Early' });
    await owner.mutation(api.threads.remove, { sessionId: 'session_early' });

    // Remove Threads
    await owner.mutation(api.threads.remove, thread);
    await expect(owner.query(api.multimedia.get, { id })).resolves.toMatchObject({ _id: id });
    await owner.mutation(api.threads.remove, branch);
    await expect(t.run((ctx) => ctx.db.get(id))).resolves.toBeNull();
  });

  test('removes the files of expired threads only', async () => {
    // Create Backend
    const t = createTestBackend();
    const withAdmin = asAdmin(t);
    const files: Id<'multimedia'>[] = [];
    for (const sessionId of ['old', 'recent']) {
      await withAdmin.mutation(api.threads.upsert, { sessionId, name: sessionId });
      const target = (await withAdmin.query(api.threads.get, { sessionId }))!._id;
      files.push(await withAdmin.mutation(api.multimedia.sharedAttach, { thread: target, name: 'photo.png', key: sessionId, type: 'image/png', size: 100 }));
      if (sessionId === 'old') await t.run((ctx) => ctx.db.patch(target, { updated: 1 }));
    }

    // Clean Threads
    await t.mutation(internal.threads.internalClean, {});
    await expect(t.run((ctx) => Promise.all(files.map((id) => ctx.db.get(id))))).resolves.toEqual([null, expect.objectContaining({ key: 'recent' })]);
  });
});

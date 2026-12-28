import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api, internal } from '../_generated/api';
import { maxUploadSize } from '../uploads';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Multimedia Fixtures

const upload = { name: 'photo.png', type: 'image/png', size: 100 };

async function seedTenantMultimedia(t: TestBackend) {
  return await t.run(async (ctx) => {
    // Create Organizations
    const organization = { logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 } as const;
    const organizationA = await ctx.db.insert('organizations', { ...organization, clerkId: 'org_a', name: 'Organization A', slug: 'organization-a' });
    const organizationB = await ctx.db.insert('organizations', { ...organization, clerkId: 'org_b', name: 'Organization B', slug: 'organization-b' });

    // Create Multimedia
    const file = { ...upload, note: '', bucket: 'private', starred: false, updated: 1, clientStarred: false } as const;
    const visibleFile = await ctx.db.insert('multimedia', { ...file, key: 'legacy-visible', clientVisible: true, organizationId: organizationA });
    const hiddenFile = await ctx.db.insert('multimedia', { ...file, key: 'legacy-hidden', clientVisible: false, organizationId: organizationA });
    const foreignFile = await ctx.db.insert('multimedia', { ...file, key: 'legacy-foreign', clientVisible: true, organizationId: organizationB });

    // Create Attachments
    for (const multimediaId of [visibleFile, hiddenFile, foreignFile]) await ctx.db.insert('attachments', { target: 'library', multimediaId, updated: 1 });

    // Return Multimedia
    return { organizationA, organizationB, visibleFile, hiddenFile, foreignFile };
  });
}

// Multimedia Tests

const paginationOpts = { numItems: 10, cursor: null };

describe('Convex multimedia browse', () => {
  test('finds only the visible files of the organization by words and kind', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationA, visibleFile, hiddenFile, foreignFile } = await seedTenantMultimedia(t);
    await t.mutation(internal.migrations.internalWords, {});

    // Browse Files
    const clientBrowse = async (search: string, kind?: 'image' | 'pdf') => (await asClient(t).query(api.multimedia.clientBrowse, { search, kind, paginationOpts })).page.map(({ _id }) => _id);
    const browse = async (search: string, kind?: 'image' | 'pdf') => (await asAdmin(t).query(api.multimedia.browse, { search, kind, organizationId: organizationA, paginationOpts })).page.map(({ _id }) => _id);

    // Verify Files
    for (const search of ['', 'PHÓTO', 'png photo']) {
      expect(await clientBrowse(search)).toEqual([visibleFile]);
      expect(await clientBrowse(search, 'image')).toEqual([visibleFile]);
      expect(await clientBrowse(search, 'pdf')).toEqual([]);
      expect((await browse(search)).sort()).toEqual([visibleFile, hiddenFile].sort());
      expect(await browse(search, 'pdf')).toEqual([]);
    }
    expect(await clientBrowse(visibleFile)).toEqual([visibleFile]);
    expect(await clientBrowse(hiddenFile)).toEqual([]);
    expect(await clientBrowse(foreignFile)).toEqual([]);
    expect(await browse(foreignFile)).toEqual([]);
  });
});

describe('Convex multimedia isolation', () => {
  // Keep scheduled R2 requests from leaving the test
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout'] }));
  afterEach(() => void vi.useRealTimers());

  test.each(['hiddenFile', 'foreignFile'] as const)('prevents a client from accessing a %s', async (name) => {
    // Create Backend
    const t = createTestBackend();
    const { [name]: id } = await seedTenantMultimedia(t);
    const withClient = asClient(t);

    // Verify Access
    await expect(withClient.query(api.multimedia.clientGet, { id })).resolves.toBeNull();
    await expect(withClient.mutation(api.multimedia.clientUpdate, { id, name: 'Unauthorized change' })).rejects.toThrow('Unauthorized');
    await expect(withClient.mutation(api.multimedia.clientRemove, { id })).rejects.toThrow('Unauthorized');
    await expect(withClient.action(api.multimedia.move, { id, bucket: 'public' })).rejects.toThrow('Unauthorized');
    await expect(asAdmin(t).query(api.multimedia.get, { id })).resolves.toMatchObject({ _id: id, name: upload.name });
  });

  test('allows a client to read, update and remove a visible file with a legacy key', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleFile: id } = await seedTenantMultimedia(t);
    const withClient = asClient(t);

    // Update File
    await withClient.mutation(api.multimedia.clientUpdate, { id, name: 'Renamed' });
    await expect(withClient.query(api.multimedia.clientGet, { id })).resolves.toMatchObject({ name: 'Renamed', url: expect.stringContaining('legacy-visible') });

    // Remove File
    await withClient.mutation(api.multimedia.clientRemove, { id });
    await expect(withClient.query(api.multimedia.clientGet, { id })).resolves.toBeNull();
  });

  test.each([
    { bucket: 'public', generate: api.multimedia.sharedPublicUpload, sync: api.multimedia.sharedPublicSync },
    { bucket: 'private', generate: api.multimedia.sharedPrivateUpload, sync: api.multimedia.sharedPrivateSync }
  ] as const)('registers a client upload to the $bucket bucket once', async ({ bucket, generate, sync }) => {
    // Create Backend
    const t = createTestBackend();
    const { organizationA } = await seedTenantMultimedia(t);
    const withClient = asClient(t);

    // Upload File
    const { key, url } = await withClient.mutation(generate, {});
    expect(key.startsWith(`${organizationA}/`)).toBe(true);
    expect(new URL(url).pathname).toContain(key);
    await withClient.mutation(sync, { key });

    // Verify Registration
    const id = await withClient.mutation(api.multimedia.clientCreate, { ...upload, key, bucket });
    await expect(withClient.query(api.multimedia.clientGet, { id })).resolves.toMatchObject({ key, bucket, clientVisible: true });
    await expect(withClient.mutation(api.multimedia.clientCreate, { ...upload, key, bucket })).rejects.toThrow('File already exists');
    await expect(asAdmin(t).mutation(api.multimedia.create, { ...upload, key, bucket })).rejects.toThrow('File already exists');
  });

  test('prevents a client from registering or syncing a key not issued to its organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationA } = await seedTenantMultimedia(t);
    const withClient = asClient(t);

    // Obtain Keys
    const { key: foreignKey } = await asClient(t, 'client_456', 'org_b').mutation(api.multimedia.sharedPrivateUpload, {});
    const { key: adminKey } = await asAdmin(t).mutation(api.multimedia.sharedPrivateUpload, {});
    const keys = [foreignKey, adminKey, 'legacy-foreign', `${organizationA}/../${foreignKey}`, `${organizationA}/`, `${organizationA}`];

    // Verify Keys
    for (const key of keys) {
      await expect(withClient.mutation(api.multimedia.clientCreate, { ...upload, key, bucket: 'private' })).rejects.toThrow('Unauthorized');
      await expect(withClient.mutation(api.multimedia.sharedPrivateSync, { key })).rejects.toThrow('Unauthorized');
      await expect(withClient.mutation(api.multimedia.sharedPublicSync, { key })).rejects.toThrow('Unauthorized');
    }
  });

  test('requires an identity with an organization to request a client upload', async () => {
    // Create Backend
    const t = createTestBackend();

    // Verify Upload
    await expect(t.mutation(api.multimedia.sharedPublicUpload, {})).rejects.toThrow('Unauthorized');
    await expect(asClient(t).mutation(api.multimedia.sharedPublicUpload, {})).rejects.toThrow('Organization not found');
  });

  test('allows an admin to upload a file for an organization once', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationB } = await seedTenantMultimedia(t);
    const withAdmin = asAdmin(t);

    // Upload File
    const { key } = await withAdmin.mutation(api.multimedia.sharedPublicUpload, {});
    await withAdmin.mutation(api.multimedia.sharedPublicSync, { key });
    const args = { ...upload, key, bucket: 'public', organizationId: organizationB } as const;

    // Verify Registration
    const id = await withAdmin.mutation(api.multimedia.create, args);
    await expect(withAdmin.query(api.multimedia.get, { id })).resolves.toMatchObject({ key, clientVisible: false, organizationId: organizationB });
    await expect(withAdmin.mutation(api.multimedia.create, args)).rejects.toThrow('File already exists');
  });

  test.each([
    { name: 'file', type: 'text/html', size: 100, error: 'Html files' },
    { name: 'file', type: 'Text/HTML; charset=utf-8', size: 100, error: 'Html files' },
    { name: 'file', type: 'application/xhtml+xml', size: 100, error: 'Html files' },
    { name: 'page.HTM', type: '', size: 100, error: 'Html files' },
    { name: 'page.xhtml', type: 'application/octet-stream', size: 100, error: 'Html files' },
    { name: 'photo.png', type: 'image/png', size: 0, error: 'empty' },
    { name: 'video.mp4', type: 'video/mp4', size: maxUploadSize + 1, error: 'exceeds 2 GB' }
  ])('rejects registering "$name" declared as "$type" of $size bytes', async ({ name, type, size, error }) => {
    // Create Backend
    const t = createTestBackend();
    await seedTenantMultimedia(t);
    const withClient = asClient(t);
    const { key } = await withClient.mutation(api.multimedia.sharedPublicUpload, {});
    const args = { name, key, bucket: 'public', type, size } as const;

    // Verify Registration
    await expect(withClient.mutation(api.multimedia.clientCreate, args)).rejects.toThrow(error);
    await expect(asAdmin(t).mutation(api.multimedia.create, args)).rejects.toThrow(error);
  });

  test.each([
    { name: 'brand.zip', type: 'application/zip', size: 100 },
    { name: 'project.prproj', type: 'application/octet-stream', size: 100 },
    { name: 'video.mp4', type: 'video/mp4', size: maxUploadSize }
  ])('registers "$name" declared as "$type" of $size bytes', async (file) => {
    // Create Backend
    const t = createTestBackend();
    await seedTenantMultimedia(t);
    const withClient = asClient(t);
    const { key } = await withClient.mutation(api.multimedia.sharedPrivateUpload, {});

    // Verify Registration
    const id = await withClient.mutation(api.multimedia.clientCreate, { ...file, key, bucket: 'private' });
    await expect(withClient.query(api.multimedia.clientGet, { id })).resolves.toMatchObject(file);
  });
});

describe('Convex multimedia urls', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['Date'] }));
  afterEach(() => void vi.useRealTimers());

  test('keeps a private url stable and valid for at least 12 hours', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleFile: id } = await seedTenantMultimedia(t);
    const withClient = asClient(t);

    // Obtain Urls
    const obtainUrl = async (date: string) => {
      vi.setSystemTime(new Date(date));
      const file = await withClient.query(api.multimedia.clientGet, { id });
      return file!.url!;
    };
    const first = await obtainUrl('2026-01-01T00:00:01Z');
    const last = await obtainUrl('2026-01-01T11:59:59Z');
    const next = await obtainUrl('2026-01-01T12:00:00Z');

    // Verify Urls
    expect(last).toBe(first);
    expect(next).not.toBe(first);
    expect(new URL(first).searchParams.get('X-Amz-Date')).toBe('20260101T000000Z');
    expect(new URL(first).searchParams.get('X-Amz-Expires')).toBe('86400');
  });

  test('signs a download with the file name for visible files only', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleFile, hiddenFile, foreignFile } = await seedTenantMultimedia(t);
    const withClient = asClient(t);
    await withClient.mutation(api.multimedia.clientUpdate, { id: visibleFile, name: 'Año "1" (final).zip' });

    // Verify Download
    const url = new URL(await withClient.mutation(api.multimedia.clientDownload, { id: visibleFile }));
    expect(`${url.host}${url.pathname}`).toContain('private-test');
    expect(url.pathname).toContain('legacy-visible');
    expect(url.searchParams.get('response-content-disposition')).toBe("attachment; filename*=UTF-8''A%C3%B1o%20%221%22%20%28final%29.zip");

    // Verify Access
    for (const id of [hiddenFile, foreignFile]) {
      await expect(withClient.mutation(api.multimedia.clientDownload, { id })).rejects.toThrow('Unauthorized');
      await expect(withClient.mutation(api.multimedia.download, { id })).rejects.toThrow('Unauthorized');
      await expect(asAdmin(t).mutation(api.multimedia.download, { id })).resolves.toContain('response-content-disposition');
    }
    await expect(t.mutation(api.multimedia.clientDownload, { id: visibleFile })).rejects.toThrow('Unauthorized');
  });

  test('signs a public file download through the storage endpoint', async () => {
    // Create Backend
    const t = createTestBackend();
    await seedTenantMultimedia(t);
    const withAdmin = asAdmin(t);
    const id = await withAdmin.mutation(api.multimedia.create, { ...upload, key: 'public-file', bucket: 'public' });

    // Verify Download
    const url = await withAdmin.mutation(api.multimedia.download, { id });
    expect(url).toContain('public-test');
    expect(url).toContain('X-Amz-Signature');
  });
});

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { maxUploadSize } from '../uploads';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Multimedia Fixtures

const upload = { name: 'photo.png', type: 'image/png', size: 100 };

async function seedTenantMultimedia(t: TestBackend) {
  return await t.run(async (ctx) => {
    // Create Organizations
    const organization = { logo: '', plan: 'onboarding', onboarded: true, status: 'active', starred: false, updated: 1 } as const;
    const organizationA = await ctx.db.insert('organizations', { ...organization, clerkId: 'org_a', name: 'Organization A', slug: 'organization-a' });
    const organizationB = await ctx.db.insert('organizations', { ...organization, clerkId: 'org_b', name: 'Organization B', slug: 'organization-b' });

    // Create Multimedia
    const file = { ...upload, note: '', bucket: 'private', starred: false, updated: 1, clientStarred: false } as const;
    const visibleFile = await ctx.db.insert('multimedia', { ...file, key: 'legacy-visible', clientVisible: true, organizationId: organizationA });
    const hiddenFile = await ctx.db.insert('multimedia', { ...file, key: 'legacy-hidden', clientVisible: false, organizationId: organizationA });
    const foreignFile = await ctx.db.insert('multimedia', { ...file, key: 'legacy-foreign', clientVisible: true, organizationId: organizationB });

    // Return Multimedia
    return { organizationA, organizationB, visibleFile, hiddenFile, foreignFile };
  });
}

// Multimedia Tests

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
    { type: 'text/html', size: 100, error: 'Only images' },
    { type: 'application/x-pdf-fake', size: 100, error: 'Only images' },
    { type: '', size: 100, error: 'Only images' },
    { type: 'image/png', size: 0, error: 'empty' },
    { type: 'video/mp4', size: maxUploadSize + 1, error: 'exceeds' }
  ])('rejects registering a declared "$type" file of $size bytes', async ({ type, size, error }) => {
    // Create Backend
    const t = createTestBackend();
    await seedTenantMultimedia(t);
    const withClient = asClient(t);
    const { key } = await withClient.mutation(api.multimedia.sharedPublicUpload, {});
    const args = { name: 'file', key, bucket: 'public', type, size } as const;

    // Verify Registration
    await expect(withClient.mutation(api.multimedia.clientCreate, args)).rejects.toThrow(error);
    await expect(asAdmin(t).mutation(api.multimedia.create, args)).rejects.toThrow(error);
  });
});

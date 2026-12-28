import { describe, expect, test } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';
import type { TestBackend } from './test.setup';

// Resource Fixtures

const resource = { name: 'Cómo Generar Demanda', note: 'internal', slug: '', thumbnail: '', published: true, starred: false };

async function writeImage(t: TestBackend, id: string) {
  const file = await asAdmin(t).mutation(api.multimedia.create, { name: 'photo.png', key: crypto.randomUUID(), bucket: 'private', type: 'image/png', size: 100 });
  const content = JSON.stringify({ type: 'doc', content: [{ type: 'imageResize', attrs: { src: `/api/multimedia/${file}` } }] });
  await asAdmin(t).mutation(api.prosemirror.submitSnapshot, { id, version: 1, content });
  return { file, content };
}

// Resource Tests

describe('Convex landing resources', () => {
  test('gives every resource its own address', async () => {
    // Create Resources
    const t = createTestBackend();
    const id = await asAdmin(t).mutation(api.resources.create, resource);
    await asAdmin(t).mutation(api.resources.create, resource);
    await asAdmin(t).mutation(api.resources.create, { ...resource, name: '¿?' });
    await expect(t.query(api.resources.browse).then((list) => list.map(({ slug }) => slug))).resolves.toEqual(['untitled', 'como-generar-demanda-2', 'como-generar-demanda']);

    // Keep Address When Renamed
    await asAdmin(t).mutation(api.resources.update, { id, name: 'Otro', slug: 'como-generar-demanda' });
    await expect(t.query(api.resources.read, { slug: 'como-generar-demanda' })).resolves.toMatchObject({ _id: id, name: 'Otro' });
  });

  test('shows only what is published, without the note', async () => {
    // Create Resource
    const t = createTestBackend();
    const id = await asAdmin(t).mutation(api.resources.create, resource);
    const { file, content } = await writeImage(t, id);

    // Read Published
    const published = await t.query(api.resources.read, { slug: 'como-generar-demanda' });
    expect(published).toMatchObject({ content });
    expect(published).not.toHaveProperty('note');
    await expect(t.query(api.resources.open, { id: file })).resolves.toContain('https://');

    // Hide Unpublished
    await asAdmin(t).mutation(api.resources.update, { id, published: false });
    await expect(t.query(api.resources.browse)).resolves.toEqual([]);
    await expect(t.query(api.resources.read, { slug: 'como-generar-demanda' })).resolves.toBeNull();
    await expect(t.query(api.resources.open, { id: file })).resolves.toBeNull();
  });

  test('finds the resources by words and state, without the text', async () => {
    // Create Resources
    const t = createTestBackend();
    const id = await asAdmin(t).mutation(api.resources.create, resource);
    const draft = await asAdmin(t).mutation(api.resources.create, { ...resource, name: 'Demanda en LinkedIn', published: false });

    // List Resources
    const list = async (search: string, published?: boolean) => (await asAdmin(t).query(api.resources.list, { search, published, paginationOpts: { numItems: 10, cursor: null } })).page;
    const ids = async (search: string, published?: boolean) => (await list(search, published)).map(({ _id }) => _id);

    // Verify Resources
    expect((await list(''))[0]).not.toHaveProperty('content');
    expect((await ids('')).sort()).toEqual([id, draft].sort());
    expect(await ids('', true)).toEqual([id]);
    expect(await ids('demanda', false)).toEqual([draft]);
    expect(await ids('DEMANDA como')).toEqual([id]);
    expect(await ids(draft)).toEqual([draft]);
    expect(await ids(draft, true)).toEqual([]);
    await expect(asClient(t).query(api.resources.list, { search: '', paginationOpts: { numItems: 10, cursor: null } })).rejects.toThrow('Unauthorized');
  });

  test('keeps clients away from the text and its images', async () => {
    // Create Resource
    const t = createTestBackend();
    const id = await asAdmin(t).mutation(api.resources.create, resource);
    const { file } = await writeImage(t, id);
    await t.run((ctx) => ctx.db.insert('organizations', { clerkId: 'org_a', name: 'org_a', slug: 'org_a', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }));

    // Check Access
    await expect(asClient(t).query(api.prosemirror.getSnapshot, { id })).rejects.toThrow('Document not found');
    await expect(asClient(t).query(api.multimedia.clientOpen, { id: file })).resolves.toBeNull();
  });
});

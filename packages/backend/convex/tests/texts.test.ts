import { describe, expect, test } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';

// Texts Fixtures

async function seedDocument(clientVisible = false) {
  // Create Backend
  const t = createTestBackend();
  const organizationId = await t.run((ctx) => ctx.db.insert('organizations', { clerkId: 'org_a', name: 'Acme', slug: 'acme', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }));

  // Create Document
  const id = await asAdmin(t).mutation(api.documents.create, { organizationId });
  await asAdmin(t).mutation(api.documents.update, { id, clientVisible });
  await asAdmin(t).mutation(api.texts.write, { id, markdown: '# Proposal\n\nFirst paragraph.\n\nLast paragraph.' });

  // Return Helpers
  const read = () => asAdmin(t).query(api.texts.read, { id });
  const texts = async () => (await read()).map((block) => block.text);
  const write = (change: { markdown: string; before?: string; from?: string; to?: string }) => asAdmin(t).mutation(api.texts.write, { id, ...change });
  return { t, id, read, texts, write };
}

// Texts Tests

describe('Convex texts', () => {
  test('writes a new text and adds to its end', async () => {
    const { t, id, texts, write } = await seedDocument();
    await write({ markdown: '- One\n- Two' });

    // Verify Text
    expect(await texts()).toEqual(['# Proposal', 'First paragraph.', 'Last paragraph.', '- One\n- Two']);

    // Verify Snapshot
    const { content } = await asAdmin(t).query(api.prosemirror.getSnapshot, { id });
    expect(content).toContain('bulletList');
  });

  test('keeps only the first and the last snapshot of the editor', async () => {
    const { t, id } = await seedDocument();
    const user = asAdmin(t);
    for (const version of [2, 3]) await user.mutation(api.prosemirror.submitSnapshot, { id, version, content: JSON.stringify({ type: 'doc', content: [], version }) });

    // Verify Snapshots
    const getVersion = async (version?: number) => (await user.query(api.prosemirror.getSnapshot, { id, version })) as { version: number };
    await expect(getVersion()).resolves.toMatchObject({ version: 3 });
    await expect(getVersion(2)).resolves.toMatchObject({ version: 1 });
  });

  test('inserts, replaces and removes only the given blocks', async () => {
    const { read, texts, write } = await seedDocument();
    const [, first, last] = await read();

    // Verify Insert
    await write({ markdown: 'Second **paragraph**.', before: last!.id });
    expect(await texts()).toEqual(['# Proposal', 'First paragraph.', 'Second **paragraph**.', 'Last paragraph.']);

    // Verify Replace
    await write({ markdown: '## Prices', from: first!.id });
    expect(await texts()).toEqual(['# Proposal', '## Prices', 'Second **paragraph**.', 'Last paragraph.']);

    // Verify Remove
    await write({ markdown: '', from: (await read())[1]!.id, to: last!.id });
    expect(await texts()).toEqual(['# Proposal']);
  });

  test('never changes a block that someone edited meanwhile', async () => {
    const { read, texts, write } = await seedDocument();
    const [, first] = await read();
    await write({ markdown: 'Edited by someone.', from: first!.id });

    // Verify Change
    await expect(write({ markdown: 'Mine', from: first!.id })).rejects.toThrow('The text changed');
    expect(await texts()).toContain('Edited by someone.');
  });

  test('sends the change to the open editors', async () => {
    const { t, id, write } = await seedDocument();
    const { version } = (await asAdmin(t).query(api.prosemirror.getSnapshot, { id })) as { version: number };
    await write({ markdown: 'New' });

    // Verify Steps
    const { steps } = await asAdmin(t).query(api.prosemirror.getSteps, { id, version });
    expect(steps).toHaveLength(1);
    expect(steps[0]).toContain('New');
  });

  test('can empty a text and write again', async () => {
    const { read, texts, write } = await seedDocument();
    const blocks = await read();
    await write({ markdown: '', from: blocks[0]!.id, to: blocks[2]!.id });
    expect(await texts()).toEqual(['']);

    // Verify New Text
    await write({ markdown: 'Again' });
    expect(await texts()).toEqual(['Again']);
  });

  test('only opens to clients the documents they can see', async () => {
    const hidden = await seedDocument();
    await expect(asClient(hidden.t).query(api.texts.read, { id: hidden.id })).rejects.toThrow('Unauthorized');
    await expect(asClient(hidden.t).mutation(api.texts.write, { id: hidden.id, markdown: 'Hi' })).rejects.toThrow('Unauthorized');

    // Verify Visible Document
    const visible = await seedDocument(true);
    await asClient(visible.t).mutation(api.texts.write, { id: visible.id, markdown: 'From the client' });
    expect(await visible.texts()).toContain('From the client');
    await expect(asClient(visible.t, 'client_9', 'org_b').query(api.texts.read, { id: visible.id })).rejects.toThrow();
  });
});

import { describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend, firstPage } from './test.setup';
import type { TestBackend } from './test.setup';

// Tenant Fixtures

async function seedTenantDocuments(t: TestBackend) {
  return await t.run(async (ctx) => {
    // Create Organizations
    const organizationA = await ctx.db.insert('organizations', {
      clerkId: 'org_a',
      name: 'Organization A',
      slug: 'organization-a',
      logo: '',
      plan: 'inactive',
      onboarded: true,
      starred: false,
      updated: 1
    });
    const organizationB = await ctx.db.insert('organizations', {
      clerkId: 'org_b',
      name: 'Organization B',
      slug: 'organization-b',
      logo: '',
      plan: 'inactive',
      onboarded: true,
      starred: false,
      updated: 1
    });

    // Create Documents
    const visibleDocument = await ctx.db.insert('documents', {
      name: 'Visible to organization A',
      words: 'visible to organization a',
      note: '',
      starred: false,
      updated: 3,
      clientVisible: true,
      clientStarred: false,
      organizationId: organizationA
    });
    const hiddenDocument = await ctx.db.insert('documents', {
      name: 'Hidden from clients',
      words: 'hidden from clients',
      note: '',
      starred: false,
      updated: 2,
      clientVisible: false,
      clientStarred: false,
      organizationId: organizationA
    });
    const foreignDocument = await ctx.db.insert('documents', {
      name: 'Owned by organization B',
      words: 'owned by organization b',
      note: '',
      starred: false,
      updated: 1,
      clientVisible: true,
      clientStarred: false,
      organizationId: organizationB
    });

    // Return Documents
    return { visibleDocument, hiddenDocument, foreignDocument, organizationA };
  });
}

// Tenancy Tests

describe('Convex tenant isolation', () => {
  test.each(['documents', 'meetings', 'multimedia', 'notifications', 'tasks'] as const)('opens to a client only the visible %s of its organization', async (table) => {
    // Create Backend
    const t = createTestBackend();
    const [organizationId, foreignId] = await t.run((ctx) => Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }))));

    // Create Records
    const base = { name: 'Record', words: 'record', note: 'Internal', starred: true, updated: 1 };
    const visible = { ...base, clientVisible: true, clientStarred: false };
    const record = {
      documents: visible,
      meetings: { ...base, calcomId: 'booking', start: Date.now(), end: Date.now(), organizer: 'admin@example.com', attendees: [], status: 'scheduled', attribution: 'Internal', position: [1, 0] },
      multimedia: { ...visible, key: 'file', bucket: 'private', type: 'image/png', size: 1 },
      notifications: { ...base, read: false, content: '' },
      tasks: { ...visible, status: 'pending', assigneeWords: 'Internal', position: [1, 0] }
    }[table];
    const insert = (data: object) => t.run((ctx) => ctx.db.insert(table, { ...record, ...data } as never));
    const own = await insert({ organizationId });
    const others = [await insert({ organizationId: foreignId }), await insert({})]; // Last Is Motakaro
    if ('clientVisible' in record) others.push(await insert({ organizationId, clientVisible: false }));

    // Verify Reads
    const client = asClient(t);
    const functions = api[table] as typeof api.tasks; // Shared by Most Tables
    const lists = [(await client.query(functions.clientBrowse, firstPage)).page, (await client.query(functions.clientBrowse, { ...firstPage, search: 'record' })).page, [await client.query(functions.clientGet, { id: own })]];
    if (table !== 'documents' && table !== 'multimedia') lists.push((await client.query(api[table].clientList as typeof api.tasks.clientList, {}))!);
    for (const list of lists) {
      expect(list.map((item) => item!._id)).toEqual([own]);
      if (table === 'notifications') continue; // Shared with the Team
      expect(JSON.stringify(list)).not.toContain('Internal');
      expect(JSON.stringify(list)).not.toContain('"starred"');
    }

    // Verify Others
    for (const id of others) {
      await expect(client.query(functions.clientGet, { id })).resolves.toBeNull();
      if (table !== 'meetings') await expect(client.mutation(functions.clientUpdate, { id, ...(table === 'tasks' && { clientStarred: true }) } as never)).rejects.toThrow('Unauthorized');
      if (table === 'documents' || table === 'multimedia') await expect(client.mutation(api[table].clientRemove, { id } as never)).rejects.toThrow('Unauthorized');
    }
  });

  test('searches only what the client can see, without its content', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument, hiddenDocument, foreignDocument } = await seedTenantDocuments(t);

    // Search Documents
    const search = async (search: string) => (await asClient(t).query(api.documents.clientBrowse, { ...firstPage, search })).page;

    // Verify Documents
    const [document] = await search('organization');
    expect(document).toMatchObject({ _id: visibleDocument });
    expect(document).not.toHaveProperty('content');
    expect(await search('organization')).toHaveLength(1);
    expect(await search('Órgan visible')).toHaveLength(1);
    expect(await search('organization other')).toHaveLength(0);
    expect(await search('Hidden')).toHaveLength(0);
    expect(await search(visibleDocument)).toHaveLength(1);
    expect(await search(hiddenDocument)).toHaveLength(0);
    expect(await search(foreignDocument)).toHaveLength(0);
  });

  test('lists the starred documents first, in parts', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument, hiddenDocument, organizationA: organizationId } = await seedTenantDocuments(t);
    await t.run((ctx) => ctx.db.patch(hiddenDocument, { starred: true }));

    // Obtain Documents
    const first = await asAdmin(t).query(api.documents.browse, { ...firstPage, organizationId, paginationOpts: { numItems: 1, cursor: null } });
    const second = await asAdmin(t).query(api.documents.browse, { ...firstPage, organizationId, paginationOpts: { numItems: 1, cursor: first.continueCursor } });

    // Verify Order
    expect([...first.page, ...second.page].map(({ _id }) => _id)).toEqual([hiddenDocument, visibleDocument]);

    // Verify Sort
    const byName = await asAdmin(t).query(api.documents.browse, { ...firstPage, sort: { id: 'name', desc: true }, organizationId });
    expect(byName.page.map(({ _id }) => _id)).toEqual([visibleDocument, hiddenDocument]);
  });

  test('allows a client to update a document owned by its organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument } = await seedTenantDocuments(t);
    const withClient = asClient(t);

    // Update Document
    await withClient.mutation(api.documents.clientUpdate, {
      id: visibleDocument,
      name: 'Updated by organization A',
      clientNote: 'For the board',
      clientStarred: true
    });

    // Verify Document
    await expect(withClient.query(api.documents.clientGet, { id: visibleDocument })).resolves.toMatchObject({
      name: 'Updated by organization A',
      clientNote: 'For the board',
      clientStarred: true
    });
    await expect(asAdmin(t).query(api.documents.get, { id: visibleDocument })).resolves.toMatchObject({ note: '' });
  });

  test.each(['hiddenDocument', 'foreignDocument'] as const)('prevents a client from syncing a %s', async (name) => {
    // Create Backend
    const t = createTestBackend();
    const { [name]: id } = await seedTenantDocuments(t);
    const withClient = asClient(t);
    const content = JSON.stringify({ type: 'doc', content: [] });

    // Create Snapshot
    await asAdmin(t).mutation(api.prosemirror.submitSnapshot, { id, version: 1, content });

    // Verify Reads
    await expect(withClient.query(api.prosemirror.getSnapshot, { id })).rejects.toThrow('Unauthorized');
    await expect(withClient.query(api.prosemirror.latestVersion, { id })).rejects.toThrow('Unauthorized');
    await expect(withClient.query(api.prosemirror.getSteps, { id, version: 1 })).rejects.toThrow('Unauthorized');

    // Verify Writes
    await expect(withClient.mutation(api.prosemirror.submitSnapshot, { id, version: 2, content })).rejects.toThrow('Unauthorized');
    await expect(withClient.mutation(api.prosemirror.submitSteps, { id, version: 1, clientId: 'client', steps: [] })).rejects.toThrow('Unauthorized');
  });

  test('allows a client to sync a visible document from its organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument } = await seedTenantDocuments(t);
    const withClient = asClient(t);
    const content = JSON.stringify({ type: 'doc', content: [] });

    // Submit Snapshot
    await withClient.mutation(api.prosemirror.submitSnapshot, { id: visibleDocument, version: 1, content });

    // Verify Snapshot
    await expect(withClient.query(api.prosemirror.getSnapshot, { id: visibleDocument })).resolves.toEqual({ version: 1, content });
  });

  test.each(['admin', 'client'] as const)('removes the synced content when the %s removes a document', async (app) => {
    // Schedule Manually
    vi.useFakeTimers();

    // Create Backend
    const t = createTestBackend();
    const { visibleDocument: id } = await seedTenantDocuments(t);
    const content = JSON.stringify({ type: 'doc', content: [] });
    const step = JSON.stringify({ stepType: 'replace', from: 0, to: 0 });

    // Create Content
    await asAdmin(t).mutation(api.prosemirror.submitSnapshot, { id, version: 1, content });
    await asAdmin(t).mutation(api.prosemirror.submitSteps, { id, version: 1, clientId: 'client', steps: [step] });

    // Remove Document
    if (app === 'admin') await asAdmin(t).mutation(api.documents.remove, { id });
    else await asClient(t).mutation(api.documents.clientRemove, { id });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    vi.useRealTimers();

    // Verify Document and Content
    await expect(asAdmin(t).query(api.documents.get, { id })).resolves.toBeNull();
    await expect(asAdmin(t).query(api.prosemirror.getSnapshot, { id })).resolves.toEqual({ content: null });
    await expect(asAdmin(t).query(api.prosemirror.latestVersion, { id })).resolves.toBeNull();
  });

  test('hides the note and the star of an organization from its clients', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Client in an Organization
    const id = await t.run(async (ctx) => {
      const organizationId = await ctx.db.insert('organizations', { clerkId: 'org_n', name: 'Organization N', slug: 'organization-n', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 });
      const clientId = await ctx.db.insert('clients', { clerkId: 'client_123', email: 'client@example.com', name: 'Grace', surname: 'Hopper', avatar: '', onboarded: true, starred: false, updated: 1 });
      await ctx.db.insert('memberships', { role: 'org:member', clientId, organizationId, updated: 1 });
      return organizationId;
    });

    // Verify Note
    await asAdmin(t).mutation(api.organizations.update, { id, note: 'Internal summary' });
    await expect(asAdmin(t).query(api.organizations.get, { id })).resolves.toMatchObject({ note: 'Internal summary' });
    const [organization] = (await asClient(t).query(api.organizations.clientList, {}))!;
    expect(organization).toMatchObject({ _id: id });
    expect(organization).not.toHaveProperty('note');
    expect(organization).not.toHaveProperty('starred');
  });

  test('does not return a hidden document or an invoice through another table', async () => {
    // Create Backend
    const t = createTestBackend();
    const { hiddenDocument, organizationA } = await seedTenantDocuments(t);

    // Create Invoice
    const invoice = await t.run(async (ctx) => await ctx.db.insert('invoices', { name: 'Invoice', note: '', amount: 950, currency: 'usd', status: 'paid', date: '2026-12-30', starred: false, updated: 1, organizationId: organizationA }));

    // Verify Access
    for (const id of [hiddenDocument, invoice]) {
      await expect(asClient(t).query(api.meetings.clientGet, { id })).resolves.toBeNull();
      await expect(asClient(t).query(api.multimedia.clientGet, { id })).resolves.toBeNull();
    }
  });

  test('shows clients only the public fields of their team, and hides their own note and star', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Clients
    const [organizationId] = await t.run(async (ctx) => {
      return await Promise.all(
        ['a', 'b'].map(async (key) => {
          const organizationId = await ctx.db.insert('organizations', { clerkId: `org_${key}`, name: key, slug: key, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 });
          const clientId = await ctx.db.insert('clients', { clerkId: `client_${key}`, email: `${key}@example.com`, name: key, surname: '', avatar: '', onboarded: true, starred: false, updated: 1 });
          await ctx.db.insert('memberships', { role: 'org:member', clientId, organizationId, updated: 1 });
          return organizationId;
        })
      );
    });

    // Verify Clients
    const clients = await asAdmin(t).query(api.memberships.list, { organizationId: organizationId! });
    expect(clients).toMatchObject([{ clerkId: 'client_a', role: 'org:member' }]);

    await expect(asClient(t, 'client_a', 'org_a').query(api.clients.clientList, {})).resolves.toEqual([{ clerkId: 'client_a', name: 'a', surname: '', avatar: '' }]);

    // Verify Note
    const { _id: id } = clients[0]!;
    await asAdmin(t).mutation(api.clients.update, { id, note: 'Internal note', phone: '123' });
    const profile = await asClient(t, 'client_a').query(api.clients.clientGet, {});
    expect(profile).toMatchObject({ clerkId: 'client_a', phone: '123' });
    expect(profile).not.toHaveProperty('note');
    expect(profile).not.toHaveProperty('starred');
  });
});

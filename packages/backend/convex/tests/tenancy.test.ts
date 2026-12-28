import { describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend } from './test.setup';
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
      content: 'Visible content',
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
      content: 'Hidden content',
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
      content: 'Foreign content',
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

const paginationOpts = { numItems: 10, cursor: null };

// Tenancy Tests

describe('Convex tenant isolation', () => {
  test('lists only client-visible documents from the current organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument } = await seedTenantDocuments(t);

    // Obtain Documents
    const { page: documents } = await asClient(t).query(api.documents.clientBrowse, { search: '', paginationOpts });

    // Verify Documents
    expect(documents).toHaveLength(1);
    expect(documents[0]).toMatchObject({
      _id: visibleDocument,
      name: 'Visible to organization A',
      clientVisible: true
    });
  });

  test('searches only what the client can see, without its content', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument, hiddenDocument, foreignDocument } = await seedTenantDocuments(t);

    // Search Documents
    const search = async (search: string) => (await asClient(t).query(api.documents.clientBrowse, { search, paginationOpts })).page;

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
    const first = await asAdmin(t).query(api.documents.browse, { search: '', organizationId, paginationOpts: { numItems: 1, cursor: null } });
    const second = await asAdmin(t).query(api.documents.browse, { search: '', organizationId, paginationOpts: { numItems: 1, cursor: first.continueCursor } });

    // Verify Order
    expect([...first.page, ...second.page].map(({ _id }) => _id)).toEqual([hiddenDocument, visibleDocument]);

    // Verify Sort
    const byName = await asAdmin(t).query(api.documents.browse, { search: '', sort: { id: 'name', desc: true }, organizationId, paginationOpts });
    expect(byName.page.map(({ _id }) => _id)).toEqual([visibleDocument, hiddenDocument]);
  });

  test('does not return a document owned by another organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { foreignDocument } = await seedTenantDocuments(t);

    // Verify Document
    await expect(asClient(t).query(api.documents.clientGet, { id: foreignDocument })).resolves.toBeNull();
  });

  test('prevents a client from updating a document owned by another organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { foreignDocument } = await seedTenantDocuments(t);

    // Verify Update
    await expect(
      asClient(t).mutation(api.documents.clientUpdate, {
        id: foreignDocument,
        name: 'Unauthorized change'
      })
    ).rejects.toThrow('Unauthorized');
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
      clientStarred: true
    });

    // Verify Document
    await expect(withClient.query(api.documents.clientGet, { id: visibleDocument })).resolves.toMatchObject({
      name: 'Updated by organization A',
      clientStarred: true
    });
  });

  test('does not return a document hidden from clients', async () => {
    // Create Backend
    const t = createTestBackend();
    const { hiddenDocument } = await seedTenantDocuments(t);

    // Verify Document
    await expect(asClient(t).query(api.documents.clientGet, { id: hiddenDocument })).resolves.toBeNull();
    await expect(asAdmin(t).query(api.documents.get, { id: hiddenDocument })).resolves.toMatchObject({ _id: hiddenDocument });
  });

  test('prevents a client from updating a document hidden from clients', async () => {
    // Create Backend
    const t = createTestBackend();
    const { hiddenDocument } = await seedTenantDocuments(t);

    // Verify Update
    await expect(asClient(t).mutation(api.documents.clientUpdate, { id: hiddenDocument, name: 'Unauthorized change' })).rejects.toThrow('Unauthorized');
  });

  test('allows a client to remove only visible documents from its organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { visibleDocument, hiddenDocument, foreignDocument } = await seedTenantDocuments(t);
    const withClient = asClient(t);

    // Verify Removal
    await expect(withClient.mutation(api.documents.clientRemove, { id: hiddenDocument })).rejects.toThrow('Unauthorized');
    await expect(withClient.mutation(api.documents.clientRemove, { id: foreignDocument })).rejects.toThrow('Unauthorized');
    await withClient.mutation(api.documents.clientRemove, { id: visibleDocument });
    await expect(withClient.query(api.documents.clientGet, { id: visibleDocument })).resolves.toBeNull();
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

    // Verify Content
    await expect(asAdmin(t).query(api.prosemirror.getSnapshot, { id })).resolves.toEqual({ content: null });
    await expect(asAdmin(t).query(api.prosemirror.latestVersion, { id })).resolves.toBeNull();
  });

  test('only lets admins update organizations and hides their note from clients', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Client in an Organization
    const id = await t.run(async (ctx) => {
      const organizationId = await ctx.db.insert('organizations', { clerkId: 'org_n', name: 'Organization N', slug: 'organization-n', logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 });
      const clientId = await ctx.db.insert('clients', { clerkId: 'client_123', email: 'client@example.com', name: 'Grace', surname: 'Hopper', avatar: '', onboarded: true, starred: false, updated: 1 });
      await ctx.db.insert('memberships', { role: 'org:member', clientId, organizationId, updated: 1 });
      return organizationId;
    });

    // Verify Access
    await expect(asClient(t).mutation(api.organizations.update, { id, note: 'Hacked' })).rejects.toThrow('Unauthorized');
    await expect(asClient(t).action(api.organizations.create, { name: 'Hacked', slug: 'hacked' })).rejects.toThrow('Unauthorized');
    await expect(asClient(t).action(api.organizations.rename, { clerkId: 'org_n', name: 'Hacked' })).rejects.toThrow('Unauthorized');
    await expect(asClient(t).action(api.organizations.upload, { clerkId: 'org_n', file: new ArrayBuffer(1), type: 'image/png' })).rejects.toThrow('Unauthorized');

    // Verify Note
    await asAdmin(t).mutation(api.organizations.update, { id, note: 'Internal summary' });
    await expect(asAdmin(t).query(api.organizations.get, { id })).resolves.toMatchObject({ note: 'Internal summary' });
    const [organization] = (await asClient(t).query(api.organizations.clientList, {}))!;
    expect(organization).toMatchObject({ _id: id });
    expect(organization?.note).toBeUndefined();
  });

  test('shows clients only the meetings of their organization, without the internal fields', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Meetings
    const [own, foreign, unassigned] = await t.run(async (ctx) => {
      const [a, b] = await Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 })));
      return await Promise.all([a, b, undefined].map((organizationId, index) => ctx.db.insert('meetings', { calcomId: `booking_${index}`, name: 'Client Call', note: 'Internal summary', attribution: 'Google', start: 1, end: 2, organizer: 'admin@example.com', attendees: ['client@example.com'], status: 'scheduled', starred: true, updated: 1, organizationId })));
    });

    // Verify Access
    const meetings = (await asClient(t).query(api.meetings.clientList, {}))!;
    expect(meetings.map((meeting) => meeting._id)).toEqual([own]);
    await expect(asClient(t).query(api.meetings.clientGet, { id: foreign! })).resolves.toBeNull();
    await expect(asClient(t).query(api.meetings.clientGet, { id: unassigned! })).resolves.toBeNull();

    // Verify Internal Fields
    for (const meeting of [meetings[0], await asClient(t).query(api.meetings.clientGet, { id: own! })]) {
      expect(meeting).toMatchObject({ name: 'Client Call' });
      expect(JSON.stringify(meeting)).not.toMatch(/note|starred|attribution/);
    }
  });

  test('does not return a hidden document or an invoice through another table', async () => {
    // Create Backend
    const t = createTestBackend();
    const { hiddenDocument, organizationA } = await seedTenantDocuments(t);

    // Create Invoice
    const invoice = await t.run(async (ctx) => await ctx.db.insert('invoices', { name: 'Invoice', note: '', amount: 950, starred: false, updated: 1, organizationId: organizationA }));

    // Verify Access
    for (const id of [hiddenDocument, invoice]) {
      await expect(asClient(t).query(api.meetings.clientGet, { id })).resolves.toBeNull();
      await expect(asClient(t).query(api.multimedia.clientGet, { id })).resolves.toBeNull();
    }
  });

  test('lists the clients of one organization only to admins', async () => {
    // Create Backend
    const t = createTestBackend();

    // Create Clients in Different Organizations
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
    expect(profile?.note).toBeUndefined();

    // Verify Access
    const client = asClient(t, 'client_a');
    await expect(client.mutation(api.clients.update, { id, note: 'Hacked' })).rejects.toThrow('Unauthorized');
    await expect(client.query(api.memberships.list, { organizationId: organizationId! })).rejects.toThrow('Unauthorized');
    await expect(client.query(api.invitations.list, { organizationId: organizationId! })).rejects.toThrow('Unauthorized');
    await expect(client.action(api.invitations.remove, { organizationClerkId: 'org_b', clerkId: 'inv_b' })).rejects.toThrow('Unauthorized');
    await expect(client.action(api.invitations.create, { organizationClerkId: 'org_b', email: 'a@example.com', role: 'org:member' })).rejects.toThrow('Unauthorized');
    await expect(client.action(api.memberships.remove, { organizationClerkId: 'org_b', clientClerkId: 'client_b' })).rejects.toThrow('Unauthorized');
    await expect(client.action(api.memberships.update, { role: 'org:admin', organizationClerkId: 'org_b', clientClerkId: 'client_b' })).rejects.toThrow('Unauthorized');
    await expect(client.action(api.clients.rename, { clerkId: 'client_b', name: 'Hacked', surname: '' })).rejects.toThrow('Unauthorized');
  });
});

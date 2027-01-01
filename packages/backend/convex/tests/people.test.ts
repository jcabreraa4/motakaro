import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import type { Id } from '../_generated/dataModel';
import { asAdmin, asClient, createTestBackend, firstPage, testEnv } from './test.setup';
import type { TestBackend } from './test.setup';

// People Fixtures

async function seedPeople(t: TestBackend) {
  const [organizationId, foreignId] = await t.run((ctx) => Promise.all(['org_a', 'org_b'].map((clerkId) => ctx.db.insert('organizations', { clerkId, name: clerkId, slug: clerkId, logo: '', plan: 'inactive', onboarded: true, starred: false, updated: 1 }))));

  const withAdmin = asAdmin(t);
  const createPair = async (organizationId?: typeof foreignId) => {
    const company = await withAdmin.mutation(api.companies.create, { name: 'Acme', website: 'https://www.Acme.com/es', organizationId });
    const person = await withAdmin.mutation(api.people.create, { name: 'Ána', surname: 'Pérez', email: ' Ana@Acme.com ', phone: '+34 600 12 34 56', companyId: company, organizationId });
    return { company, person };
  };
  return { organizationId, own: await createPair(organizationId), foreign: await createPair(foreignId), internal: await createPair() };
}

// People Tests

describe('Convex people and companies', () => {
  test('opens to a client everything of its organization and nothing else', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own, foreign, internal } = await seedPeople(t);
    const client = asClient(t);

    // Verify Reads
    const people = async (args = {}) => (await client.query(api.people.browse, { ...firstPage, ...args })).page.map(({ _id }) => _id);
    const companies = async (args = {}) => (await client.query(api.companies.browse, { ...firstPage, ...args })).page.map(({ _id }) => _id);
    const { organizationId: foreignId } = (await t.run((ctx) => ctx.db.get(foreign.person)))!;
    for (const args of [{}, { organizationId: foreignId }, { search: 'acme' }, { search: 'acme', organizationId: foreignId }]) {
      expect(await people(args)).toEqual([own.person]);
      expect(await companies(args)).toEqual([own.company]);
    }
    expect(await people({ companyId: own.company })).toEqual([own.person]);

    // Verify Writes
    const id = await client.mutation(api.people.create, { name: 'Leo', companyId: own.company, organizationId: foreignId });
    await expect(client.query(api.people.get, { id })).resolves.toMatchObject({ organizationId, status: 'new', company: 'Acme' });
    await client.mutation(api.people.update, { id, status: 'won', companyId: null });
    await expect(client.query(api.people.get, { id })).resolves.toSatisfy((person) => person.status === 'won' && person.name === 'Leo' && !person.companyId);
    await client.mutation(api.people.remove, { id });

    // Verify Others
    await expect(client.query(api.people.list, { emails: ['ana@acme.com'] })).rejects.toThrow('Unauthorized');
    await expect(asAdmin(t).query(api.people.list, { emails: ['Ana@Acme.com', 'leo@acme.com'] })).resolves.toMatchObject([{ _id: internal.person }]);
    for (const { person, company } of [foreign, internal]) {
      expect(await people({ companyId: company })).toEqual([]);
      expect(await people({ search: person })).toEqual([]);
      await expect(client.query(api.people.get, { id: person })).resolves.toBeNull();
      await expect(client.query(api.companies.get, { id: company })).resolves.toBeNull();
      await expect(client.mutation(api.people.update, { id: person, name: 'Leo' })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.people.remove, { id: person })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.companies.update, { id: company, name: 'Leo' })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.companies.remove, { id: company })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.people.create, { name: 'Leo', companyId: company })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.people.update, { id: own.person, companyId: company })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.people.update, { id: own.person, companies: [{ id: own.company }, { id: company }] })).rejects.toThrow('Unauthorized');
      await expect(client.mutation(api.people.create, { name: 'Leo', companies: [{ id: company }] })).rejects.toThrow('Unauthorized');
    }
  });

  test('keeps when each status started', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own } = await seedPeople(t);
    const admin = asAdmin(t);
    const getStages = () => t.run(async (ctx) => (await ctx.db.query('stages').collect()).filter((stage) => stage.personId === own.person));

    // Update Person
    await admin.mutation(api.people.update, { id: own.person, status: 'meeting' });
    await admin.mutation(api.people.update, { id: own.person, name: 'Ana', status: 'meeting' });
    await asClient(t).mutation(api.people.update, { id: own.person, status: 'won' });

    // Verify Stages
    expect(await getStages()).toMatchObject(['new', 'meeting', 'won'].map((status) => ({ status, organizationId })));
    await admin.mutation(api.people.remove, { id: own.person });
    expect(await getStages()).toEqual([]);
  });

  test('finds the opportunities that nobody follows', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own, foreign, internal } = await seedPeople(t);
    const admin = asAdmin(t);
    const age = (id: typeof own.person, status: 'contacted' | 'interested' | 'meeting') => t.run((ctx) => ctx.db.patch(id, { status, updated: 1 }));
    const review = async (organizationId?: Id<'organizations'>) => (await admin.query(api.people.review, { before: 100, organizationId })).map(({ _id }) => _id);

    // Verify Statuses
    await age(own.person, 'contacted');
    expect(await review(organizationId)).toEqual([]);
    for (const { person } of [own, foreign, internal]) await age(person, 'interested');
    expect(await review(organizationId)).toEqual([own.person]);
    expect(await review()).toEqual([internal.person]);
    expect((await asClient(t).query(api.people.review, { before: 100 })).map(({ _id }) => _id)).toEqual([own.person]);

    // Verify Tasks
    const task = await admin.mutation(api.tasks.create, { name: 'Call', note: '', status: 'pending', starred: false, clientVisible: false, clientStarred: false, adminIds: [], personId: own.person, organizationId });
    expect(await review(organizationId)).toEqual([]);
    await t.run((ctx) => ctx.db.patch(task, { status: 'finished' }));
    expect(await review(organizationId)).toEqual([]);
    await t.run((ctx) => ctx.db.patch(task, { updated: 1 }));
    expect(await review(organizationId)).toEqual([own.person]);

    // Verify Meetings
    const meeting = { calcomId: 'call', name: 'Call', note: '', end: 200, organizer: 'admin@example.com', attendees: ['Ana@Acme.com'], starred: false, updated: 1 };
    const id = await t.run((ctx) => ctx.db.insert('meetings', { ...meeting, start: 150, status: 'scheduled' }));
    expect(await review()).toEqual([]);
    expect(await review(organizationId)).toEqual([own.person]);
    await t.run((ctx) => ctx.db.patch(id, { status: 'cancelled' }));
    expect(await review()).toEqual([internal.person]);
    await t.run((ctx) => ctx.db.patch(id, { status: 'finished', start: 50 }));
    expect(await review()).toEqual([internal.person]);
  });

  test('saves and clears what the sale needs', async () => {
    // Create Backend
    const t = createTestBackend();
    const { own } = await seedPeople(t);
    const admin = asAdmin(t);

    // Update Person
    await admin.mutation(api.people.update, { id: own.person, value: 5000, source: 'referral', lostReason: ' Price ' });
    await expect(admin.query(api.people.get, { id: own.person })).resolves.toMatchObject({ value: 5000, source: 'referral', lostReason: 'Price' });
    await admin.mutation(api.people.update, { id: own.person, value: null, source: null, lostReason: '' });
    await expect(admin.query(api.people.get, { id: own.person })).resolves.toSatisfy((person) => !('value' in person) && !('source' in person) && !('lostReason' in person));
  });

  test('never repeats a person or a company in the same organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own } = await seedPeople(t);
    const admin = asAdmin(t);

    // Verify People
    await admin.mutation(api.people.update, { id: own.person, linkedin: 'https://www.linkedin.com/in/Ana-Perez/?trk=1' });
    await expect(admin.query(api.people.get, { id: own.person })).resolves.toMatchObject({ email: 'ana@acme.com', linkedin: 'https://linkedin.com/in/ana-perez' });
    await expect(admin.mutation(api.people.create, { name: 'Ana', email: 'ANA@acme.com', organizationId })).rejects.toThrow('Prospect already exists.');
    await expect(admin.mutation(api.people.create, { name: 'Ana', linkedin: 'linkedin.com/in/ana-perez', organizationId })).rejects.toThrow('Prospect already exists.');

    // Verify Companies
    await expect(admin.query(api.companies.get, { id: own.company })).resolves.toMatchObject({ website: 'acme.com' });
    await expect(admin.mutation(api.companies.create, { name: 'Acme Spain', website: 'acme.com', organizationId })).rejects.toThrow('Company already exists.');

    // Verify Empty Fields
    for (const name of ['Leo', 'Eva']) await admin.mutation(api.people.create, { name, email: ' ', organizationId });
    await admin.mutation(api.people.update, { id: own.person, email: '' });
    await expect(admin.query(api.people.get, { id: own.person })).resolves.not.toHaveProperty('email');
  });

  test('creates the people of a file with their companies, without repeating any', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own, foreign } = await seedPeople(t);
    const { organizationId: foreignId } = (await t.run((ctx) => ctx.db.get(foreign.person)))!;
    const client = asClient(t);

    // Insert People
    const people = [
      { name: 'Ana', email: 'ANA@acme.com' }, // Already Exists
      { name: ' Leo ', surname: 'Díaz', email: 'leo@acme.com', company: 'ACME' }, // Company by Its Name
      { name: 'Leo', email: 'Leo@acme.com' }, // Repeated in the File
      { name: 'Eva', company: 'Acme Spain', website: 'https://acme.com/team' }, // Company by Its Website
      { name: 'Iris', company: 'Acme', website: 'acme.es' }, // Same Name
      { name: 'Noa', company: 'Nortia' },
      { name: 'Max', company: 'nortia ', phone: '' },
      { name: ' ', email: 'nobody@acme.com' }
    ];
    await expect(client.mutation(api.people.insert, { people, organizationId: foreignId })).resolves.toBe(5);
    await expect(client.mutation(api.people.insert, { people })).resolves.toBe(0);
    await expect(client.mutation(api.people.insert, { people: [{ name: 'Max', company: 'Nortia', phone: '+34 611 111 111' }] })).resolves.toBe(0); // Without One Before
    await expect(client.mutation(api.people.insert, { people: [{ name: 'Leo', email: 'leo@acme.com', company: 'Nortia', role: 'Advisor' }] })).resolves.toBe(0);

    // Verify People
    const { page } = await asAdmin(t).query(api.people.browse, { ...firstPage, organizationId });
    const companies = Object.fromEntries(page.map((person) => [person.name, person.companyId]));
    expect(page).toHaveLength(6);
    expect(companies).toMatchObject({ Leo: own.company, Eva: own.company });
    expect(companies.Noa).toBe(companies.Max);
    expect(page.find(({ name }) => name === 'Leo')!.companies).toMatchObject([{ id: own.company }, { id: companies.Noa, role: 'Advisor' }]); // Added to the Existing One
    expect(new Set([companies.Iris, companies.Noa, own.company]).size).toBe(3);

    // Insert Companies
    await expect(client.mutation(api.companies.insert, { companies: [{ name: 'Acme', website: 'www.acme.com' }, { name: 'NORTIA' }, { name: 'Faro', website: 'faro.io', size: '11-50' }, { name: 'Faro' }] })).resolves.toBe(1);
  });

  test('keeps every company of a person with its role, the main one first', async () => {
    // Create Backend
    const t = createTestBackend();
    const { own } = await seedPeople(t);
    const client = asClient(t);
    const nortia = await client.mutation(api.companies.create, { name: 'Nortia' });
    const faro = await client.mutation(api.companies.create, { name: 'Faro' });
    const id = own.person;
    const getCompanies = async () => (await client.query(api.people.get, { id }))!.companies.map(({ name, role }) => [name, role]);
    const browse = async (args = {}) => (await client.query(api.people.browse, { ...firstPage, ...args })).page.map(({ _id }) => _id);

    // Verify Companies
    await client.mutation(api.people.update, {
      id,
      companies: [
        { id: own.company, role: 'CEO' },
        { id: nortia, role: ' Partner ' },
        { id: faro, role: '' }
      ]
    });
    expect(await getCompanies()).toEqual([
      ['Acme', 'CEO'],
      ['Nortia', 'Partner'],
      ['Faro', undefined]
    ]);
    await expect(client.query(api.people.get, { id })).resolves.toMatchObject({ company: 'Acme', role: 'CEO', companyId: own.company });
    await expect(client.mutation(api.people.update, { id, companies: [{ id: faro }, { id: faro }] })).rejects.toThrow('They are already in this company.');

    // Verify Lists
    for (const companyId of [own.company, nortia, faro]) expect(await browse({ companyId })).toEqual([id]);
    for (const search of ['nortia', 'partner', 'faro ceo']) expect(await browse({ search })).toEqual([id]);
    expect(await browse({ companyId: nortia, status: 'won' })).toEqual([]);
    expect(await browse({ companyId: nortia, search: 'leo' })).toEqual([]);

    // Verify Main One
    await client.mutation(api.people.update, { id, companyId: nortia, role: 'CEO' });
    expect(await getCompanies()).toEqual([
      ['Nortia', 'Partner'],
      ['Faro', undefined]
    ]);
    await client.mutation(api.people.update, { id, companyId: nortia, role: 'Founder' });
    await client.mutation(api.people.update, { id, companyId: own.company });
    expect(await getCompanies()).toEqual([
      ['Acme', 'Founder'],
      ['Faro', undefined]
    ]);
    await client.mutation(api.people.update, { id, companyId: null });
    expect(await getCompanies()).toEqual([['Faro', undefined]]);

    // Verify Removal
    await client.mutation(api.people.update, { id, companies: [{ id: own.company }, { id: nortia }] });
    await client.mutation(api.people.remove, { id });
    expect(await t.run((ctx) => ctx.db.query('jobs').collect())).toEqual([]);
  });

  test('finds people by any of their data, in every order', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own } = await seedPeople(t);
    const admin = asAdmin(t);
    const other = await admin.mutation(api.people.create, { name: 'Bea', status: 'won', starred: true, organizationId });
    const browse = async (args = {}) => (await admin.query(api.people.browse, { ...firstPage, organizationId, ...args })).page.map(({ _id }) => _id);

    // Verify Searches
    for (const search of ['ana perez', 'acme', 'ana@acme.com', '600123456', '+34 600123456', '+34 600 12']) expect(await browse({ search })).toEqual([own.person]);
    expect(await browse({ status: 'won' })).toEqual([other]);

    // Verify Orders
    expect(await browse()).toEqual([other, own.person]);
    for (const id of ['name', 'company']) expect(await browse({ sort: { id, desc: false } })).toEqual([own.person, other]);
    for (const id of ['status', 'updated', '_creationTime']) expect(await browse({ sort: { id, desc: false } })).toHaveLength(2);
    for (const id of ['name', 'website', 'industry', 'updated', '_creationTime']) await expect(admin.query(api.companies.browse, { ...firstPage, organizationId, sort: { id, desc: true } })).resolves.toHaveProperty('page');
  });

  test('keeps the people of a company that changes its name or is removed', async () => {
    // Create Backend
    vi.useFakeTimers();
    const t = createTestBackend();
    const { organizationId, own } = await seedPeople(t);
    const admin = asAdmin(t);
    const count = 450; // More than Two Parts
    await t.run(async (ctx) => {
      for (let index = 0; index < count; index++) await ctx.db.insert('people', { name: `${index}`, surname: '', note: '', status: 'new', starred: false, updated: 1, companyId: own.company, organizationId });
    });
    const other = await admin.mutation(api.companies.create, { name: 'Faro', organizationId });
    const both = await admin.mutation(api.people.create, {
      name: 'Bea',
      companies: [
        { id: other, role: 'CEO' },
        { id: own.company, role: 'Partner' }
      ],
      organizationId
    });
    const getWords = () => t.run(async (ctx) => (await ctx.db.get(both))!.words);
    const countPeople = (words: string) => t.run(async (ctx) => (await ctx.db.query('people').collect()).filter((person) => person.organizationId === organizationId && person.companyWords === words).length);

    // Verify Name
    await admin.mutation(api.companies.update, { id: own.company, name: 'Nortia' });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await countPeople('nortia')).toBe(count + 1);
    expect(await getWords()).toContain('nortia');

    // Verify Removal
    await admin.mutation(api.companies.remove, { id: own.company });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await countPeople('\uffff')).toBe(count + 1);
    await expect(admin.query(api.people.get, { id: own.person })).resolves.not.toHaveProperty('companyId');
    expect(await getWords()).not.toContain('nortia');
    await expect(admin.query(api.people.get, { id: both })).resolves.toMatchObject({ companies: [{ id: other, role: 'CEO' }] });
    vi.useRealTimers();
  });
});

// FullEnrich Mock

const fullenrich = vi.fn<(url: string, body: { webhook_url: string; data: Record<string, unknown>[] }) => Response>();

async function sendResult(t: TestBackend, personId: string, result: object, status = 'FINISHED', secret = testEnv.FULLENRICH_API_KEY) {
  const body = JSON.stringify({ status, data: [{ custom: { person_id: personId }, ...result }] });
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const signature = Buffer.from(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body))).toString('hex');
  return await t.fetch('/fullenrich-sync', { method: 'POST', headers: { 'x-signature-sha1': signature }, body });
}

describe('Convex search of emails and phones', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fullenrich.mockReset().mockImplementation(() => Response.json({ enrichment_id: 'enrichment_a' }));
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => fullenrich(url, JSON.parse(init.body as string)));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  test('writes only what the person did not have', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own } = await seedPeople(t);
    const admin = asAdmin(t);
    const id = await admin.mutation(api.people.create, { name: 'Leo', surname: 'Gil', role: 'CEO', companyId: own.company, organizationId });
    const get = () => admin.query(api.people.get, { id });

    // Verify Single Search
    await admin.action(api.people.enrich, { id, fields: ['email'] });
    expect(fullenrich.mock.calls[0]![1].data).toEqual([{ first_name: 'Leo', last_name: 'Gil', company_name: 'Acme', domain: 'acme.com', enrich_fields: ['contact.work_emails'], custom: { person_id: id } }]);
    await expect(admin.action(api.people.enrich, { id, fields: ['email'] })).rejects.toThrow('Already searching.');
    expect(fullenrich).toHaveBeenCalledTimes(1);

    await expect(admin.action(api.people.enrich, { id: own.person, fields: ['email'] })).rejects.toThrow('They already have it.');
    expect(fullenrich).toHaveBeenCalledTimes(1);

    // Verify Result
    const result = { contact_info: { most_probable_work_email: { email: 'Leo@Acme.com', status: 'DELIVERABLE' } }, profile: { employment: { current: { title: 'Founder', company: { name: 'Other' } } } } };
    expect((await sendResult(t, id, result, 'FINISHED', 'wrong')).status).toBe(401);
    await expect(get()).resolves.toMatchObject({ enrichment: { status: 'searching' } });
    expect((await sendResult(t, id, result)).status).toBe(200);
    await expect(get()).resolves.toMatchObject({ email: 'leo@acme.com', role: 'CEO', company: 'Acme', enrichment: { status: 'found' } });
  });

  test('says when nothing is found or it fails', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId } = await seedPeople(t);
    const admin = asAdmin(t);
    const id = await admin.mutation(api.people.create, { name: 'Leo', organizationId });
    const getStatus = async () => (await admin.query(api.people.get, { id }))?.enrichment?.status;

    // Verify Missing Data
    await expect(admin.action(api.people.enrich, { id, fields: ['email'] })).rejects.toThrow('Add their LinkedIn first.');
    await admin.mutation(api.people.update, { id, linkedin: 'linkedin.com/in/leo' });

    // Verify Results
    await admin.action(api.people.enrich, { id, fields: ['email'] });
    await sendResult(t, id, { contact_info: { most_probable_work_email: { email: 'leo@acme.com', status: 'INVALID' } } });
    expect(await getStatus()).toBe('missing');
    await sendResult(t, id, { contact_info: { most_probable_work_email: { email: 'ana@acme.com', status: 'DELIVERABLE' } } });
    await expect(admin.query(api.people.get, { id })).resolves.not.toHaveProperty('email');
    await sendResult(t, id, {}, 'CREDITS_INSUFFICIENT');
    expect(await getStatus()).toBe('failed');

    // Verify Errors
    fullenrich.mockImplementationOnce(() => new Response('No credits', { status: 402 }));
    await expect(admin.action(api.people.enrich, { id, fields: ['email'] })).rejects.toThrow('Not enough credits.');
    expect(await getStatus()).toBe('failed');

    // Verify Missing Result
    await admin.action(api.people.enrich, { id, fields: ['email'] });
    expect(await getStatus()).toBe('searching');
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await getStatus()).toBe('failed');
  });
});

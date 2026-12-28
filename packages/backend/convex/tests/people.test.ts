import { describe, expect, test, vi } from 'vitest';

import { api } from '../_generated/api';
import { asAdmin, asClient, createTestBackend, firstPage } from './test.setup';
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

    // Verify Reads, Asking for Another Organization Changes Nothing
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
    }
  });

  test('never repeats a person or a company in the same organization', async () => {
    // Create Backend
    const t = createTestBackend();
    const { organizationId, own } = await seedPeople(t);
    const admin = asAdmin(t);

    // Verify People
    await admin.mutation(api.people.update, { id: own.person, linkedin: 'https://www.linkedin.com/in/Ana-Perez/?trk=1' });
    await expect(admin.query(api.people.get, { id: own.person })).resolves.toMatchObject({ email: 'ana@acme.com', linkedin: 'https://linkedin.com/in/ana-perez' });
    await expect(admin.mutation(api.people.create, { name: 'Ana', email: 'ANA@acme.com', organizationId })).rejects.toThrow('Person already exists.');
    await expect(admin.mutation(api.people.create, { name: 'Ana', linkedin: 'linkedin.com/in/ana-perez', organizationId })).rejects.toThrow('Person already exists.');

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
      { name: 'Iris', company: 'Acme', website: 'acme.es' }, // Another One With the Same Name
      { name: 'Noa', company: 'Nortia' },
      { name: 'Max', company: 'nortia ', phone: '' },
      { name: ' ', email: 'nobody@acme.com' }
    ];
    await expect(client.mutation(api.people.insert, { people, organizationId: foreignId })).resolves.toBe(5);
    await expect(client.mutation(api.people.insert, { people: people.slice(0, 3) })).resolves.toBe(0);

    // Verify People
    const { page } = await asAdmin(t).query(api.people.browse, { ...firstPage, organizationId });
    const companies = Object.fromEntries(page.map((person) => [person.name, person.companyId]));
    expect(page).toHaveLength(6);
    expect(companies).toMatchObject({ Leo: own.company, Eva: own.company });
    expect(companies.Noa).toBe(companies.Max);
    expect(new Set([companies.Iris, companies.Noa, own.company]).size).toBe(3);

    // Insert Companies
    await expect(client.mutation(api.companies.insert, { companies: [{ name: 'Acme', website: 'www.acme.com' }, { name: 'NORTIA' }, { name: 'Faro', website: 'faro.io', size: '11-50' }, { name: 'Faro' }] })).resolves.toBe(1);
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
    const count = 450; // More Than Two Parts
    await t.run(async (ctx) => {
      for (let index = 0; index < count; index++) await ctx.db.insert('people', { name: `${index}`, surname: '', note: '', status: 'new', starred: false, updated: 1, companyId: own.company, organizationId });
    });
    const countPeople = (words: string) => t.run(async (ctx) => (await ctx.db.query('people').collect()).filter((person) => person.organizationId === organizationId && person.companyWords === words).length);

    // Verify Name
    await admin.mutation(api.companies.update, { id: own.company, name: 'Nortia' });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await countPeople('nortia')).toBe(count + 1);

    // Verify Removal
    await admin.mutation(api.companies.remove, { id: own.company });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    expect(await countPeople('\uffff')).toBe(count + 1);
    await expect(admin.query(api.people.get, { id: own.person })).resolves.not.toHaveProperty('companyId');
    vi.useRealTimers();
  });
});

import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc } from './_generated/dataModel';
import type { QueryCtx } from './_generated/server';
import { adminAction, adminQuery, internalMutation, sharedMutation, sharedQuery } from './functions';
import { type Person, peopleCompanies, peopleSource, peopleStatus } from './schema';
import { type EnrichContact, startEnrichment } from './services/fullenrich';
import { findNamesake, findRepeated, formatFields, obtainCompany, verifyUnique } from './utils/crm';
import { listCompanies, setCompanies, verifyCompanies } from './utils/jobs';
import { emptyPage, getPage, mapPage, pageArgs } from './utils/pages';
import { getRecord, getSharedRecord, verifyRecord, verifySharedRecord } from './utils/records';
import { hasWords } from './utils/words';

const maxSearch = 15 * 60 * 1000;

const fields = {
  surname: v.optional(v.string()),
  note: v.optional(v.string()),
  status: v.optional(peopleStatus),
  starred: v.optional(v.boolean()),
  role: v.optional(v.string()),
  email: v.optional(v.string()),
  phone: v.optional(v.string()),
  linkedin: v.optional(v.string()),
  value: v.optional(v.union(v.number(), v.null())),
  source: v.optional(v.union(peopleSource, v.null())),
  lostReason: v.optional(v.string()),
  companies: v.optional(peopleCompanies) // All of Them
};

const enrichFields = v.array(v.union(v.literal('email'), v.literal('phone')));

async function toPerson(ctx: QueryCtx, person: Doc<'people'>): Promise<Person> {
  const companies = await listCompanies(ctx, person);
  return { ...person, company: companies[0]?.name, companies };
}

export const browse = sharedQuery({
  args: {
    ...pageArgs,
    status: v.optional(peopleStatus),
    companyId: v.optional(v.id('companies')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { status, companyId, organizationId, ...args }) => {
    // Verify Company
    if (companyId && !(await getSharedRecord(ctx, 'companies', companyId))) return emptyPage;

    // Obtain People
    const scope = companyId ? { companyId } : { organizationId: ctx.organization?._id ?? organizationId };
    const { page, ...result } = await getPage(ctx, 'people', args, { scope, filter: { status } });

    // Obtain People with Other Jobs
    const jobs =
      companyId && result.isDone
        ? await ctx.db
            .query('jobs')
            .withIndex('by_companyId', (q) => q.eq('companyId', companyId))
            .collect()
        : [];
    const others = (await Promise.all(jobs.map(({ personId }) => ctx.db.get(personId)))).filter((person) => !!person);
    const matches = others.filter((person) => (!status || person.status === status) && hasWords(person.words ?? '', args.search));

    // Return People
    return await mapPage({ ...result, page: [...page, ...matches] }, (person) => toPerson(ctx, person));
  }
});

export const list = adminQuery({
  args: {
    emails: v.array(v.string())
  },
  handler: async (ctx, args) => {
    // Return Prospects of Motakaro
    const people = await Promise.all(
      args.emails.map((email) =>
        ctx.db
          .query('people')
          .withIndex('by_organizationId_email', (q) => q.eq('organizationId', undefined).eq('email', email.toLowerCase()))
          .first()
      )
    );
    return people.filter((person) => person !== null);
  }
});

// Opportunities That Nobody Follows
export const review = sharedQuery({
  args: {
    before: v.number(), // Last Movement
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { before, ...args }) => {
    // Obtain Opportunities
    const organizationId = ctx.organization?._id ?? args.organizationId;
    const people = await Promise.all(
      (['interested', 'meeting'] as const).map((status) =>
        ctx.db
          .query('people')
          .withIndex('by_organizationId_status', (q) => q.eq('organizationId', organizationId).eq('status', status))
          .filter((q) => q.lt(q.field('updated'), before))
          .collect()
      )
    );

    // Obtain Attendees
    const meetings = organizationId
      ? [] // Only Motakaro Meets Its Prospects
      : await ctx.db
          .query('meetings')
          .withIndex('by_start', (q) => q.gte('start', before))
          .collect();
    const attendees = new Set(meetings.filter(({ status }) => status !== 'cancelled' && status !== 'rejected').flatMap((meeting) => meeting.attendees.map((email) => email.toLowerCase())));

    // Return Quiet Ones
    const quiet = await Promise.all(
      people.flat().map(async (person) => {
        if (person.email && attendees.has(person.email)) return [];
        const tasks = await ctx.db
          .query('tasks')
          .withIndex('by_personId', (q) => q.eq('personId', person._id))
          .collect();
        return tasks.some((task) => task.status !== 'finished' || task.updated >= before) ? [] : [await toPerson(ctx, person)];
      })
    );
    return quiet.flat().sort((a, b) => a.updated - b.updated);
  }
});

export const get = sharedQuery({
  args: {
    id: v.string()
  },
  handler: async (ctx, args) => {
    // Return Person
    const person = await getSharedRecord(ctx, 'people', args.id);
    return person && (await toPerson(ctx, person));
  }
});

export const create = sharedMutation({
  args: {
    ...fields,
    name: v.string(),
    companyId: v.optional(v.id('companies')),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { companyId, companies, ...args }) => {
    // Verify Person
    const organizationId = ctx.organization?._id ?? args.organizationId;
    const data = formatFields(args);
    companies ??= companyId ? [{ id: companyId, role: data.role }] : [];
    await verifyUnique(ctx, 'people', organizationId, data);
    await verifyCompanies(ctx, companies, organizationId);

    // Create Person
    const id = await ctx.db.insert('people', { surname: '', note: '', status: 'new', starred: false, ...data, updated: Date.now(), organizationId });
    await setCompanies(ctx, id, companies);
    return id;
  }
});

// Existing Ones Only Add Their Company
export const insert = sharedMutation({
  args: {
    people: v.array(
      v.object({
        name: v.string(),
        surname: v.optional(v.string()),
        role: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        linkedin: v.optional(v.string()),
        company: v.optional(v.string()), // Created When Missing
        website: v.optional(v.string()),
        note: v.optional(v.string())
      })
    ),
    organizationId: v.optional(v.id('organizations'))
  },
  handler: async (ctx, { people, ...args }) => {
    const organizationId = ctx.organization?._id ?? args.organizationId;
    let created = 0;

    for (const person of people) {
      // Check Person
      const { company: name, website, ...data } = formatFields(person);
      if (!data.name) continue;
      const companyId = name ? await obtainCompany(ctx, organizationId, { name, website }) : undefined;

      // Add Company
      const repeated = data.email || data.linkedin ? await findRepeated(ctx, 'people', organizationId, data) : await findNamesake(ctx, organizationId, data, companyId);
      if (repeated) {
        const companies = await listCompanies(ctx, repeated);
        if (companyId && !companies.some(({ id }) => id === companyId)) await setCompanies(ctx, repeated._id, [...companies, { id: companyId, role: data.role }]);
        continue;
      }

      // Create Person
      await ctx.db.insert('people', { surname: '', note: '', status: 'new', starred: false, ...data, companyId, updated: Date.now(), organizationId });
      created++;
    }

    // Return Count
    return created;
  }
});

export const remove = sharedMutation({
  args: {
    id: v.id('people')
  },
  handler: async (ctx, args) => {
    // Verify Person
    await verifySharedRecord(ctx, 'people', args.id);

    // Remove Person
    await setCompanies(ctx, args.id, []);
    await ctx.db.delete(args.id);
  }
});

export const update = sharedMutation({
  args: {
    ...fields,
    id: v.id('people'),
    name: v.optional(v.string()),
    companyId: v.optional(v.union(v.id('companies'), v.null())) // Replaces the Main One
  },
  handler: async (ctx, { id, companyId, companies, ...args }) => {
    // Verify Person
    const person = await verifySharedRecord(ctx, 'people', id);
    const data = formatFields(args);
    await verifyUnique(ctx, 'people', person.organizationId, data, id);

    // Replace Main Company
    if (companyId !== undefined && (companyId ?? undefined) !== person.companyId) {
      const others = (await listCompanies(ctx, person)).filter((company) => company.id !== person.companyId);
      const main = others.find((company) => company.id === companyId) ?? (companyId && { id: companyId, role: 'role' in data ? data.role : person.role });
      companies = main ? [main, ...others.filter((company) => company !== main)] : others;
    }

    if (companies) await verifyCompanies(ctx, companies, person.organizationId);

    // Update Person
    await ctx.db.patch(id, { ...data, updated: Date.now() });
    if (companies) await setCompanies(ctx, id, companies);
  }
});

// Admin Functions

export const enrich = adminAction({
  args: {
    id: v.id('people'),
    fields: enrichFields
  },
  handler: async (ctx, { id, fields }) => {
    // Start Search
    const contact: EnrichContact = await ctx.runMutation(internal.people.internalSearch, { id, fields });
    try {
      await startEnrichment(id, contact, fields);
    } catch (error) {
      await ctx.runMutation(internal.people.internalFinish, { id, hasFailed: true });
      throw error;
    }
  }
});

// Internal Mutations

export const internalSearch = internalMutation({
  args: {
    id: v.id('people'),
    fields: enrichFields
  },
  handler: async (ctx, { id, fields }): Promise<EnrichContact> => {
    // Verify Person
    const person = await verifyRecord(ctx, 'people', id);
    const company = person.companyId && (await ctx.db.get(person.companyId));
    if (person.enrichment?.status === 'searching') throw new ConvexError('Already searching.');
    if (fields.some((field) => person[field])) throw new ConvexError('They already have it.');
    if (!person.linkedin && !(person.surname && company)) throw new ConvexError('Add their LinkedIn first.');

    // Update Person
    const date = Date.now();
    await ctx.db.patch(id, { enrichment: { status: 'searching', date } });
    await ctx.scheduler.runAfter(maxSearch, internal.people.internalExpire, { id, date });

    // Return Contact
    return { first_name: person.name, last_name: person.surname || undefined, company_name: company?.name, domain: company?.website, linkedin_url: person.linkedin };
  }
});

// Fills Empty Fields
export const internalFinish = internalMutation({
  args: {
    id: v.string(),
    hasFailed: v.boolean(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    role: v.optional(v.string()),
    company: v.optional(v.string()),
    website: v.optional(v.string())
  },
  handler: async (ctx, { id, hasFailed, company: name, website, ...args }) => {
    // Obtain Person
    const person = await getRecord(ctx, 'people', id);
    if (!person) return; // Removed or from Another Place

    // Obtain New Fields
    const { organizationId } = person;
    const data: Partial<typeof args> = {};
    for (const [field, value] of Object.entries(formatFields(args)) as [keyof typeof args, string | undefined][]) {
      if (value && !person[field] && !(await findRepeated(ctx, 'people', organizationId, { [field]: value }))) data[field] = value;
    }
    const companyId = person.companyId ?? (name ? await obtainCompany(ctx, organizationId, formatFields({ name, website })) : undefined);

    // Update Person
    const status = data.email || data.phone ? 'found' : hasFailed ? 'failed' : 'missing';
    await ctx.db.patch(person._id, { ...data, companyId, enrichment: { status, date: Date.now() }, updated: Date.now() });
  }
});

// Result Never Arrived
export const internalExpire = internalMutation({
  args: {
    id: v.id('people'),
    date: v.number()
  },
  handler: async (ctx, { id, date }) => {
    // Update Person
    const person = await ctx.db.get(id);
    if (person?.enrichment?.status === 'searching' && person.enrichment.date === date) await ctx.db.patch(id, { enrichment: { status: 'failed', date: Date.now() } });
  }
});

// Updates People of a Company
export const internalSync = internalMutation({
  args: {
    companyId: v.id('companies'),
    cursor: v.optional(v.string())
  },
  handler: async (ctx, { companyId, cursor }) => {
    // Obtain People
    const { page, isDone, continueCursor } = await ctx.db
      .query('people')
      .withIndex('by_companyId_starred_updated', (q) => q.eq('companyId', companyId))
      .paginate({ numItems: 200, cursor: cursor ?? null });
    const jobs = cursor
      ? []
      : await ctx.db
          .query('jobs')
          .withIndex('by_companyId', (q) => q.eq('companyId', companyId))
          .collect();
    const others = (await Promise.all(jobs.map(({ personId }) => ctx.db.get(personId)))).filter((person) => !!person);

    // Update People
    const company = await ctx.db.get(companyId);
    for (const person of [...page, ...others]) {
      if (company) await ctx.db.patch(person._id, {});
      else await setCompanies(ctx, person._id, await listCompanies(ctx, person)); // Without the Removed One
    }

    // Continue with the Next Ones
    if (!isDone) await ctx.scheduler.runAfter(0, internal.people.internalSync, { companyId, cursor: continueCursor });
  }
});

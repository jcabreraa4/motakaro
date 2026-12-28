import { ConvexError, v } from 'convex/values';

import { internal } from './_generated/api';
import type { Doc, Id } from './_generated/dataModel';
import type { MutationCtx, QueryCtx } from './_generated/server';
import { formatFields, isRepeated, obtainCompany, verifyUnique } from './crm';
import { type EnrichContact, startEnrichment } from './fullenrich';
import { adminAction, internalMutation, sharedMutation, sharedQuery } from './functions';
import { emptyPage, getPage, mapPage, pageArgs, select } from './pages';
import { getRecord, getSharedRecord, verifyRecord, verifySharedRecord } from './records';
import { type Person, peopleStatus } from './schema';

const maxSearch = 15 * 60 * 1000;

const fields = {
  surname: v.optional(v.string()),
  note: v.optional(v.string()),
  status: v.optional(peopleStatus),
  starred: v.optional(v.boolean()),
  role: v.optional(v.string()),
  email: v.optional(v.string()),
  phone: v.optional(v.string()),
  linkedin: v.optional(v.string())
};

const enrichFields = v.array(v.union(v.literal('email'), v.literal('phone')));

async function toPerson(ctx: QueryCtx, person: Doc<'people'>): Promise<Person> {
  const company = person.companyId && (await ctx.db.get(person.companyId));
  return { ...person, company: company?.name };
}

// Both Belong to the Same Organization
async function verifyCompany(ctx: MutationCtx, companyId: Id<'companies'>, organizationId?: Id<'organizations'>) {
  const company = await verifyRecord(ctx, 'companies', companyId);
  if (company.organizationId !== organizationId) throw new ConvexError('Unauthorized');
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

    // Return People
    const scope = companyId ? { companyId } : { organizationId: ctx.organization?._id ?? organizationId };
    const people = await getPage(ctx, 'people', args, { scope, filter: { status } });
    return await mapPage(people, (person) => toPerson(ctx, person));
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
  handler: async (ctx, args) => {
    // Verify Person
    const organizationId = ctx.organization?._id ?? args.organizationId;
    const data = formatFields(args);
    await verifyUnique(ctx, 'people', organizationId, data);
    if (data.companyId) await verifyCompany(ctx, data.companyId, organizationId);

    // Create Person
    return await ctx.db.insert('people', { surname: '', note: '', status: 'new', starred: false, ...data, updated: Date.now(), organizationId });
  }
});

// Many From a File, the Ones That Already Exist Are Skipped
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
        company: v.optional(v.string()), // Its Name, Created When It Does Not Exist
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
      if (!data.name || (await isRepeated(ctx, 'people', organizationId, data))) continue;

      // Create Person
      const companyId = name ? await obtainCompany(ctx, organizationId, { name, website }) : undefined;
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
    await ctx.db.delete(args.id);
  }
});

export const update = sharedMutation({
  args: {
    ...fields,
    id: v.id('people'),
    name: v.optional(v.string()),
    companyId: v.optional(v.union(v.id('companies'), v.null())) // Null Removes It
  },
  handler: async (ctx, { id, companyId, ...args }) => {
    // Verify Person
    const person = await verifySharedRecord(ctx, 'people', id);
    const data = formatFields(args);
    await verifyUnique(ctx, 'people', person.organizationId, data, id);
    if (companyId) await verifyCompany(ctx, companyId, person.organizationId);

    // Update Person
    await ctx.db.patch(id, {
      ...data,
      ...(companyId !== undefined ? { companyId: companyId ?? undefined } : {}),
      updated: Date.now()
    });
  }
});

// Admin Functions, Since the Credits Are of Motakaro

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
      await ctx.runMutation(internal.people.internalFinish, { id, failed: true });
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

// Only Writes What the Person Did Not Have
export const internalFinish = internalMutation({
  args: {
    id: v.string(),
    failed: v.boolean(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    linkedin: v.optional(v.string()),
    role: v.optional(v.string()),
    company: v.optional(v.string()),
    website: v.optional(v.string())
  },
  handler: async (ctx, { id, failed, company: name, website, ...args }) => {
    // Obtain Person
    const person = await getRecord(ctx, 'people', id);
    if (!person) return; // Removed or From Another Place

    // Obtain New Fields, Never the Email or LinkedIn of Another Person
    const { organizationId } = person;
    const data: Partial<typeof args> = {};
    for (const [field, value] of Object.entries(formatFields(args)) as [keyof typeof args, string | undefined][]) {
      if (value && !person[field] && !(await isRepeated(ctx, 'people', organizationId, { [field]: value }))) data[field] = value;
    }
    const companyId = person.companyId ?? (name ? await obtainCompany(ctx, organizationId, formatFields({ name, website })) : undefined);

    // Update Person
    const status = args.email || args.phone ? 'found' : failed ? 'failed' : 'missing';
    await ctx.db.patch(person._id, { ...data, companyId, enrichment: { status, date: Date.now() }, updated: Date.now() });
  }
});

// The Result Did Not Arrive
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

// A Company Changed Its Name or Was Removed, Its People Are Written in Parts
export const internalSync = internalMutation({
  args: {
    companyId: v.id('companies'),
    cursor: v.optional(v.string())
  },
  handler: async (ctx, { companyId, cursor }) => {
    // Update People
    const company = await ctx.db.get(companyId);
    const { page, isDone, continueCursor } = await select(ctx, 'people', { companyId }, 'starred_updated').paginate({ numItems: 200, cursor: cursor ?? null });
    for (const person of page) await ctx.db.patch(person._id, company ? {} : { companyId: undefined });

    // Continue With the Next Ones
    if (!isDone) await ctx.scheduler.runAfter(0, internal.people.internalSync, { companyId, cursor: continueCursor });
  }
});

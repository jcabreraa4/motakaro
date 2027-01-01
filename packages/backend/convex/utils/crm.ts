import { ConvexError } from 'convex/values';

import type { Doc, Id } from '../_generated/dataModel';
import type { MutationCtx } from '../_generated/server';
import { toWords } from './words';

// Unique per Organization

const names = { people: 'Prospect', companies: 'Company' };

type CrmTable = keyof typeof names;

// Normalized Formats
const formats: Record<string, (text: string) => string> = {
  email: (text) => text.toLowerCase(),
  website: (text) =>
    text
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/[/?#].*$/, ''),
  linkedin: (text) => {
    const [, kind, slug] = text.toLowerCase().match(/linkedin\.com\/(in|company|school)\/([^/?#]+)/) ?? [];
    return slug ? `https://linkedin.com/${kind}/${slug}` : text;
  }
};

const required = ['name', 'surname', 'note']; // Others Accept Empty

export function formatFields<Fields extends object>(fields: Fields) {
  const entries = Object.entries(fields).map(([name, value]) => {
    if (value === null) return [name, undefined];
    if (typeof value !== 'string') return [name, value];
    const text = formats[name]?.(value.trim()) ?? value.trim();
    return [name, required.includes(name) ? text : text || undefined];
  });
  return Object.fromEntries(entries) as { [Name in keyof Fields]: Exclude<Fields[Name], null> };
}

interface UniqueFields {
  email?: string; // Only in People
  website?: string; // Only in Companies
  linkedin?: string;
}

export async function findRepeated<Table extends CrmTable>(ctx: MutationCtx, table: Table, organizationId: Id<'organizations'> | undefined, { email, website, linkedin }: UniqueFields, id?: Id<Table>) {
  const records = await Promise.all([
    email &&
      ctx.db
        .query('people')
        .withIndex('by_organizationId_email', (q) => q.eq('organizationId', organizationId).eq('email', email))
        .first(),
    website &&
      ctx.db
        .query('companies')
        .withIndex('by_organizationId_website', (q) => q.eq('organizationId', organizationId).eq('website', website))
        .first(),
    linkedin &&
      ctx.db
        .query(table as CrmTable)
        .withIndex('by_organizationId_linkedin', (q) => q.eq('organizationId', organizationId).eq('linkedin', linkedin))
        .first()
  ]);
  return records.find((record) => record && record._id !== id) as Doc<Table> | undefined;
}

export async function verifyUnique<Table extends CrmTable>(ctx: MutationCtx, table: Table, organizationId: Id<'organizations'> | undefined, fields: UniqueFields, id?: Id<Table>) {
  if (await findRepeated(ctx, table, organizationId, fields, id)) throw new ConvexError(`${names[table]} already exists.`);
}

// Compares the Website
export async function findCompany(ctx: MutationCtx, organizationId: Id<'organizations'> | undefined, { name, website }: { name: string; website?: string }): Promise<Doc<'companies'> | null | undefined> {
  // Find by Website
  const company =
    website &&
    (await ctx.db
      .query('companies')
      .withIndex('by_organizationId_website', (q) => q.eq('organizationId', organizationId).eq('website', website))
      .first());
  if (company) return company;

  // Find by Name
  const words = toWords(name);
  const companies = await ctx.db
    .query('companies')
    .withIndex('by_organizationId_words', (q) => q.eq('organizationId', organizationId).gte('words', words).lt('words', `${words}\uffff`))
    .take(100);
  return companies.find((company) => toWords(company.name) === words && (!website || !company.website));
}

export async function obtainCompany(ctx: MutationCtx, organizationId: Id<'organizations'> | undefined, fields: { name: string; website?: string }) {
  const company = await findCompany(ctx, organizationId, fields);
  return company ? company._id : await ctx.db.insert('companies', { ...fields, note: '', starred: false, updated: Date.now(), organizationId });
}

// Same Name in the Same Company
export async function findNamesake(ctx: MutationCtx, organizationId: Id<'organizations'> | undefined, { name, surname, phone }: { name: string; surname?: string; phone?: string }, companyId?: Id<'companies'>) {
  const words = toWords(name, surname);
  const people = await ctx.db
    .query('people')
    .withIndex('by_organizationId_words', (q) => q.eq('organizationId', organizationId).gte('words', words).lt('words', `${words}\uffff`))
    .take(100);
  return people.find((person) => toWords(person.name, person.surname) === words && person.companyId === companyId && (!phone || !person.phone || phone === person.phone));
}

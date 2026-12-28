import { ConvexError } from 'convex/values';

import type { Id } from './_generated/dataModel';
import type { MutationCtx } from './_generated/server';
import { select } from './pages';

// Records of the CRM Are Never Repeated in the Same Organization

const names = { people: 'Person', companies: 'Company' };

type CrmTable = keyof typeof names;

// The Same Data Is Always Written the Same Way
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

const required = ['name', 'surname', 'note']; // The Other Texts Are Removed When They Are Empty

export function formatFields<Fields extends object>(fields: Fields) {
  const entries = Object.entries(fields).map(([name, value]) => {
    if (typeof value !== 'string') return [name, value];
    const text = formats[name]?.(value.trim()) ?? value.trim();
    return [name, required.includes(name) ? text : text || undefined];
  });
  return Object.fromEntries(entries) as Fields;
}

interface UniqueFields {
  email?: string;
  website?: string;
  linkedin?: string;
}

export async function verifyUnique<Table extends CrmTable>(ctx: MutationCtx, table: Table, organizationId: Id<'organizations'> | undefined, { email, website, linkedin }: UniqueFields, id?: Id<Table>) {
  for (const [name, value] of Object.entries({ email, website, linkedin })) {
    if (!value) continue;
    const record = await select(ctx, table, { organizationId, [name]: value } as never).first();
    if (record && record._id !== id) throw new ConvexError(`${names[table]} already exists.`);
  }
}

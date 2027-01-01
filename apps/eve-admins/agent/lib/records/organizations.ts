import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { defineSection } from '@workspace/records/workspace';

import { readFile } from '@/agent/lib/multimedia';

export const organizations = defineSection({
  name: 'organization',
  list: ({ convex }) => convex.query(api.organizations.list, {}),
  get: ({ convex }, id) => convex.query(api.organizations.get, { id }),
  toRow: (organization) => ({
    id: organization._id,
    name: organization.name,
    slug: organization.slug,
    plan: organization.plan,
    website: organization.website,
    industry: organization.industry,
    language: organization.language,
    phone: organization.phone,
    linkedin: organization.linkedin,
    twitter: organization.twitter,
    note: organization.note,
    starred: organization.starred
  }),
  async read({ convex }, organization) {
    const members = await convex.query(api.memberships.list, { organizationId: organization._id });
    return { members: members.map(({ _id, name, surname, email, role }) => ({ id: _id, name: `${name} ${surname}`.trim(), email, role })) };
  },
  create: {
    input: z.object({
      name: z.string(),
      slug: z.string().describe('Lowercase letters, numbers and hyphens, from the name by default')
    }),
    isSensitive: () => true, // Counts in the Plan
    run: async ({ convex }, data) => {
      await convex.action(api.organizations.create, data);
    }
  },
  update: {
    input: z
      .object({
        name: z.string(),
        logo: z.string().describe('Id of an image, generated or of the library, or path of an attached one'),
        website: z.string(),
        industry: z.string(),
        language: z.string(),
        phone: z.string(),
        linkedin: z.string(),
        twitter: z.string(),
        note: z.string().describe('Internal, its clients do not see it'),
        starred: z.boolean()
      })
      .partial(),
    isSensitive: ({ name, logo }) => name !== undefined || logo !== undefined, // Seen by Clients
    async run(ctx, organization, { name, logo, ...data }) {
      const { convex } = ctx;
      if (name !== undefined) await convex.action(api.organizations.rename, { clerkId: organization.clerkId, name });
      if (logo) {
        const { data: file, type } = await readFile(logo, ctx);
        await convex.action(api.organizations.upload, { clerkId: organization.clerkId, file: new Uint8Array(file).buffer, type });
      }
      if (Object.keys(data).length) await convex.mutation(api.organizations.update, { id: organization._id, ...data });
    }
  }
});

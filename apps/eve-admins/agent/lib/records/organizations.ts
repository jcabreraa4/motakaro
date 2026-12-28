import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { defineSection } from '@workspace/records/workspace';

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
    isSensitive: () => true, // Clerk Counts It in the Plan
    run: async ({ convex }, data) => {
      await convex.action(api.organizations.create, data);
    }
  },
  update: {
    input: z
      .object({
        name: z.string(),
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
    isSensitive: ({ name }) => name !== undefined, // Its Clients See It
    async run({ convex }, organization, { name, ...data }) {
      if (name !== undefined) await convex.action(api.organizations.rename, { clerkId: organization.clerkId, name });
      if (Object.keys(data).length) await convex.mutation(api.organizations.update, { id: organization._id, ...data });
    }
  }
});

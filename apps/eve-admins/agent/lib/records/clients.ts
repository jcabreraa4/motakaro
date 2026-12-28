import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { listPages } from '@workspace/records/utils/list-pages';
import { defineSection } from '@workspace/records/workspace';

// They Join Through an Invitation, so They Are Not Created Here
export const clients = defineSection({
  name: 'client',
  async list({ convex }, { organizationId }) {
    if (!organizationId) return await listPages((paginationOpts) => convex.query(api.clients.browse, { search: '', paginationOpts }));
    const organization = await convex.query(api.organizations.get, { id: organizationId });
    return organization ? await convex.query(api.memberships.list, { organizationId: organization._id }) : [];
  },
  get: ({ convex }, id) => convex.query(api.clients.get, { id }),
  toRow: (client, { timeZone }) => ({
    id: client._id,
    name: `${client.name} ${client.surname}`.trim(),
    email: client.email,
    phone: client.phone,
    linkedin: client.linkedin,
    twitter: client.twitter,
    seen: client.seen && formatDate(client.seen, timeZone),
    note: client.note,
    starred: client.starred
  }),
  async read({ convex }, client) {
    const organizations = await convex.query(api.organizations.list, { clientId: client._id });
    return { city: client.location?.city, country: client.location?.country, organizations: organizations.map(({ _id, name }) => ({ id: _id, name })) };
  },
  update: {
    input: z
      .object({
        name: z.string().describe('Without the surname'),
        surname: z.string(),
        phone: z.string(),
        linkedin: z.string(),
        twitter: z.string(),
        note: z.string().describe('Internal, the client does not see it'),
        starred: z.boolean()
      })
      .partial(),
    isSensitive: ({ name, surname }) => name !== undefined || surname !== undefined, // Changes Their Account
    async run({ convex }, client, { name, surname, ...data }) {
      if (name !== undefined || surname !== undefined) await convex.action(api.clients.rename, { clerkId: client.clerkId, name: name ?? client.name, surname: surname ?? client.surname });
      if (Object.keys(data).length) await convex.mutation(api.clients.update, { id: client._id, ...data });
    }
  }
});

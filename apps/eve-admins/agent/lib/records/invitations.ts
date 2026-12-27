import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { formatDate } from '@workspace/records/utils/dates';
import { recordId } from '@workspace/records/utils/fields';
import { type RecordsContext, defineSection } from '@workspace/records/workspace';

async function findClerkId({ convex }: RecordsContext, id: string) {
  const organization = await convex.query(api.organizations.get, { id });
  if (!organization) throw new Error('Organization not found');
  return organization.clerkId;
}

// Pending Ones, the Accepted Are Clients
export const invitations = defineSection({
  name: 'invitation',
  async list({ convex }, { organizationId }) {
    const organizations = await convex.query(api.organizations.list, {});
    const selected = organizations.filter((organization) => !organizationId || organization._id === organizationId);
    const invitations = await Promise.all(selected.map((organization) => convex.query(api.invitations.list, { organizationId: organization._id })));
    return invitations.flat();
  },
  get: ({ convex }, id) => convex.query(api.invitations.get, { id }),
  toRow: (invitation, { timeZone, names }) => ({
    id: invitation._id,
    email: invitation.email,
    role: invitation.role,
    date: formatDate(invitation._creationTime, timeZone),
    expires: formatDate(invitation.expires, timeZone),
    organization: names[invitation.organizationId]
  }),
  create: {
    input: z.object({
      email: z.email().describe('Given by the user, never guessed'),
      organizationId: recordId('organizations'),
      role: z.enum(['org:member', 'org:admin']).default('org:member').describe('Admins also manage the billing')
    }),
    isSensitive: () => true, // Clerk Sends an Email
    async run(ctx, { organizationId, ...data }) {
      await ctx.convex.action(api.invitations.create, { ...data, organizationClerkId: await findClerkId(ctx, organizationId) });
    }
  },
  async remove(ctx, invitation) {
    await ctx.convex.action(api.invitations.remove, { clerkId: invitation.clerkId, organizationClerkId: await findClerkId(ctx, invitation.organizationId) });
  }
});

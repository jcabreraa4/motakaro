import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import type { AdminSection } from '@workspace/backend/utils/sections';
import { readTimeZone } from '@workspace/records/utils/dates';
import { recordId } from '@workspace/records/utils/fields';
import type { Section, Workspace } from '@workspace/records/workspace';

import { readPerson } from '@/agent/lib/clerk';
import { runConvex } from '@/agent/lib/convex';
import { getPermission } from '@/agent/lib/permission';
import { accounts } from '@/agent/lib/records/accounts';
import { admins } from '@/agent/lib/records/admins';
import { clients } from '@/agent/lib/records/clients';
import { companies } from '@/agent/lib/records/companies';
import { conversations } from '@/agent/lib/records/conversations';
import { documents } from '@/agent/lib/records/documents';
import { invitations } from '@/agent/lib/records/invitations';
import { invoices } from '@/agent/lib/records/invoices';
import { meetings } from '@/agent/lib/records/meetings';
import { multimedia } from '@/agent/lib/records/multimedia';
import { notifications } from '@/agent/lib/records/notifications';
import { organizations } from '@/agent/lib/records/organizations';
import { people } from '@/agent/lib/records/people';
import { posts } from '@/agent/lib/records/posts';
import { resources } from '@/agent/lib/records/resources';
import { tasks } from '@/agent/lib/records/tasks';

// Sections of the Agent
export const workspace: Workspace = {
  sections: { meetings, tasks, documents, multimedia, posts, accounts, people, companies, resources, clients, organizations, invitations, invoices, conversations, notifications, admins } satisfies Record<AdminSection, Section>,
  filters: {
    organizationId: recordId('organizations').nullable().optional().describe('Null for the internal records of Motakaro, or omit it for all of them. Resources, conversations and notifications are only internal'),
    mine: z.boolean().optional().describe('Only the open tasks assigned to the user')
  },
  async open(ctx) {
    // Obtain Names
    const convex = await runConvex(ctx);
    const [organizations, admins] = await Promise.all([convex.query(api.organizations.list, {}), convex.query(api.admins.list, {})]);
    const names = [...organizations.map(({ _id, name }) => [_id, name]), ...admins.map(({ _id, name, surname }) => [_id, `${name} ${surname}`.trim()])];

    // Return Context
    return { convex, timeZone: readTimeZone(ctx.session.auth.current?.attributes.timeZone), names: Object.fromEntries(names) };
  },
  readPerson,
  getPermission: async (ctx) => getPermission(await runConvex(ctx)),
  isShared: ({ clientVisible, published }) => !!clientVisible || !!published
};

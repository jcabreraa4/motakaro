import { z } from 'zod';

import { api } from '@workspace/backend/_generated/api';
import { openPage } from '@workspace/records/tools/open-page';

import { workspace } from '@/agent/lib/records';
import { env } from '@/env';

// Only in Motakaro
const internal = { clients: 'clients', organizations: 'organizations', invoices: 'invoices', resources: 'resources', chatbot: 'conversations', notifications: 'notifications' };

export default openPage(workspace, {
  origin: env.CORS_ORIGINS.split(',')[0],
  sections: { ...internal, overview: null, todolist: null, meetings: 'meetings', multimedia: 'multimedia', documents: 'documents', posts: 'posts', calendar: null, accounts: null, prospects: 'people', companies: 'companies', analytics: null },
  input: {
    organization: z.string().describe('Slug of the organization, or motakaro. It is the first part of the open page, so stay in the same one unless they name another')
  },
  async getBase({ convex }, { page, organization, record }) {
    if (page in internal) return '/motakaro';

    // Inside Their Organization
    const organizations = await convex.query(api.organizations.list, {});
    const found = organizations.find(({ _id, slug }) => (record ? _id === record.organizationId : slug === organization));
    if (!found && !record && organization !== 'motakaro') throw new Error('Organization not found, look for its slug with list_records');
    return `/${found?.slug ?? 'motakaro'}`;
  }
});

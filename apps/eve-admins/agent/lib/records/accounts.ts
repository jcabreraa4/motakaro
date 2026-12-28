import { api } from '@workspace/backend/_generated/api';
import { accounts as shared } from '@workspace/records/sections/accounts';
import { defineSection } from '@workspace/records/workspace';

import { listEverywhere } from '@/agent/lib/records/list-everywhere';

export const accounts = defineSection({
  ...shared,
  list: (ctx, { organizationId }) => listEverywhere(ctx, organizationId, (organizationId) => ctx.convex.query(api.accounts.list, { organizationId })),
  toRow: (account, ctx) => ({ ...shared.toRow(account, ctx), organization: account.organizationId ? ctx.names[account.organizationId] : 'Motakaro' })
});

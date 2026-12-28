import { useQuery } from 'convex/react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { AccountsItem } from '@workspace/publishing/components/accounts-item';

export function AccountsRecord({ id }: { id: string }) {
  const account = useQuery(api.accounts.get, { id });

  return <AgentsLoader record={account}>{(account) => <AccountsItem account={account} />}</AgentsLoader>;
}

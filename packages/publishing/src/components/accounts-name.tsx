import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';

export function AccountsName({ id }: { id: string }) {
  const account = useQuery(api.accounts.get, { id });

  return account?.name;
}

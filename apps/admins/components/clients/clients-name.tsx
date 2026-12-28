import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';

export function ClientsName({ id }: { id: string }) {
  const client = useQuery(api.clients.get, { id });

  return client && `${client.name} ${client.surname}`;
}

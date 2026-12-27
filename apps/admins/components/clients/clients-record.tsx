import { useQuery } from 'convex/react';
import { UserRoundIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { ClientsMenu } from '@/components/clients/clients-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function ClientsRecord({ id }: { id: string }) {
  const client = useQuery(api.clients.get, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={client}>
      {(client) => (
        <AgentsRecord
          icon={UserRoundIcon}
          image={client.avatar}
          title={`${client.name} ${client.surname}`}
          description={client.email}
          isStarred={client.starred}
          actions={<ClientsMenu client={client} />}
          onOpen={() => openRecord('clients', client)}
        />
      )}
    </AgentsLoader>
  );
}

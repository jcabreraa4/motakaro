import { useMutation } from 'convex/react';
import { PenIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';

import { ClientsUpdate } from '@/components/clients/clients-update';

export function ClientsMenu({ client }: { client: Client }) {
  const updateClient = useMutation(api.clients.update);

  return (
    <ActionsMenu>
      <ClientsUpdate client={client}>
        <ActionsItem
          icon={PenIcon}
          label="Update Client"
          isKeptOpen
        />
      </ClientsUpdate>
      <ActionsStar
        noun="Client"
        isStarred={client.starred}
        onUpdate={(starred) => updateClient({ id: client._id, starred })}
      />
      <ActionsOpen path={`/motakaro/clients/${client._id}`} />
    </ActionsMenu>
  );
}

import { useMutation } from 'convex/react';
import { ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

import { ClientsUpdate } from '@/components/clients/clients-update';

export function ClientsMenu({ client }: { client: Client }) {
  const updateClient = useMutation(api.clients.update);

  function openExternally() {
    window.open(`/motakaro/clients/${client._id}`, '_blank');
  }

  function handleUpdate() {
    updateClient({ id: client._id, starred: !client.starred })
      .then(() => toast.success(client.starred ? 'Client unstarred successfully.' : 'Client starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <ClientsUpdate client={client}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon />
          Update Client
        </DropdownMenuItem>
      </ClientsUpdate>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {client.starred ? <StarOffIcon /> : <StarIcon />}
        {client.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
    </ActionsMenu>
  );
}

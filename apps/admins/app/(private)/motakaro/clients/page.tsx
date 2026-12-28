'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { PlusIcon, UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { Button } from '@workspace/ui/components/button';

import { ClientsInvite } from '@/components/clients/clients-invite';
import { ClientsTable } from '@/components/clients/clients-table';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const clients = useQuery(api.clients.list, isLoaded ? {} : 'skip');

  const filtered = clients?.filter((client) => matchesWords(toWords(client.name, client.surname, client.email, client._id, client.clerkId), searchFilter));

  return (
    <ListSection
      icon={UsersIcon}
      title="Clients"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
      renderAction={(variant) => (
        <ClientsInvite>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Invite Client
          </Button>
        </ClientsInvite>
      )}
    >
      {(clients) => <ClientsTable clients={clients} />}
    </ListSection>
  );
}

'use client';

import { useAuth } from '@clerk/nextjs';
import { PlusIcon, UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';

import { ClientsInvite } from '@/components/clients/clients-invite';
import { ClientsTable } from '@/components/clients/clients-table';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: clients, pages } = usePages(api.clients.browse, isLoaded ? { search: searchFilter.trim() } : 'skip');

  return (
    <ListSection
      icon={UsersIcon}
      title="Clients"
      records={clients}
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
      {(clients) => (
        <ClientsTable
          clients={clients}
          pages={pages}
        />
      )}
    </ListSection>
  );
}

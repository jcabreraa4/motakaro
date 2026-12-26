'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { PlusIcon, UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

import { ClientsInvite } from '@/components/clients/clients-invite';
import { ClientsTable } from '@/components/clients/clients-table';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const clients = useQuery(api.clients.list, isLoaded ? {} : 'skip');

  const filtered = clients?.filter((client) => {
    const matchesName = `${client.name} ${client.surname}`.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesEmail = client.email.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesId = client._id.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesClerkId = client.clerkId.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesName || matchesEmail || matchesId || matchesClerkId;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <SearchInput
          disabled={!clients || clients.length === 0}
          value={searchFilter}
          onValueChange={setSearchFilter}
        />
        <ClientsInvite>
          <Button
            variant="outline"
            className="min-w-50"
          >
            <PlusIcon />
            Invite Client
          </Button>
        </ClientsInvite>
      </section>
      {!clients ? (
        <GenericLoader />
      ) : clients.length === 0 ? (
        <EmptySection
          icon={UsersIcon}
          title="No Clients Available"
          description="There are currently no clients available."
        >
          <ClientsInvite>
            <Button className="min-w-50">
              <PlusIcon />
              Invite Client
            </Button>
          </ClientsInvite>
        </EmptySection>
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={UsersIcon}
          title="No Clients Found"
          description="No clients match your search criteria."
        />
      ) : (
        <ClientsTable clients={filtered || []} />
      )}
    </InsetSection>
  );
}

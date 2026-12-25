'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { PlusIcon, SearchIcon, UsersIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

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
        <InputGroup className="flex-1">
          <InputGroupInput
            disabled={!clients || clients.length === 0}
            placeholder="Search..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchFilter('');
              }
            }}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          {searchFilter && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                className="hover:bg-transparent"
                onClick={() => setSearchFilter('')}
              >
                <KbdGroup>
                  <Kbd>
                    <XIcon />
                    ESC
                  </Kbd>
                </KbdGroup>
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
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

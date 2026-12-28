'use client';

import type { Preloaded } from 'convex/react';
import { UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { Separator } from '@workspace/ui/components/separator';

import { ClientsDetails } from '@/components/clients/clients-details';
import { ClientsHeader } from '@/components/clients/clients-header';
import { ClientsNote } from '@/components/clients/clients-note';
import { MeetingsList } from '@/components/meetings/meetings-list';
import { OrganizationsList } from '@/components/organizations/organizations-list';

interface ClientsPageProps {
  preloaded: Preloaded<typeof api.clients.get>;
}

export function ClientsPage({ preloaded }: ClientsPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={UsersIcon}
      noun="Client"
      title="Clients"
      path="/motakaro/clients"
      getName={(client) => `${client.name} ${client.surname}`}
    >
      {(client) => (
        <RecordSection
          aside={
            <>
              <ClientsHeader client={client} />
              <ClientsDetails client={client} />
              <Separator />
              <ClientsNote client={client} />
            </>
          }
        >
          <OrganizationsList client={client} />
          <MeetingsList client={client} />
        </RecordSection>
      )}
    </RecordPage>
  );
}

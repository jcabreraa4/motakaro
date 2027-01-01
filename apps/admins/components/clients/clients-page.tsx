'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { UserRoundIcon, UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';

import { ClientsDetails } from '@/components/clients/clients-details';
import { MeetingsList } from '@/components/meetings/meetings-list';
import { OrganizationsList } from '@/components/organizations/organizations-list';

interface ClientsPageProps {
  preloaded: Preloaded<typeof api.clients.get>;
}

export function ClientsPage({ preloaded }: ClientsPageProps) {
  const updateClient = useMutation(api.clients.update);

  return (
    <RecordPage
      preloaded={preloaded}
      icon={UsersIcon}
      noun="Client"
      title="Clients"
      path="/motakaro/clients"
      getName={getPersonName}
    >
      {(client) => (
        <RecordSection
          title={getPersonName(client)}
          image={
            <Avatar size="lg">
              <AvatarImage
                src={client.avatar}
                alt={client.name}
              />
              <AvatarFallback>
                <UserRoundIcon />
              </AvatarFallback>
            </Avatar>
          }
          details={<ClientsDetails client={client} />}
          note={
            <RecordNote
              value={client.note}
              onSave={(note) => updateClient({ id: client._id, note })}
            />
          }
        >
          <OrganizationsList client={client} />
          <MeetingsList
            name={getPersonName(client)}
            email={client.email}
          />
        </RecordSection>
      )}
    </RecordPage>
  );
}

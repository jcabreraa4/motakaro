'use client';

import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordSection } from '@workspace/layout/components/record-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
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
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <ClientsLoaded preloaded={preloaded} />;
}

function ClientsLoaded({ preloaded }: ClientsPageProps) {
  const { setBreadcrumbs } = useHeader();

  const client = usePreloadedQuery(preloaded);

  useEffect(() => {
    if (client) setBreadcrumbs([{ text: `${client.name} ${client.surname}` }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [client, setBreadcrumbs]);

  if (!client) {
    return (
      <InsetSection>
        <EmptySection
          icon={UsersIcon}
          title="404 Not Found"
          description="The client record could not be found."
        >
          <FastLink href="/motakaro/clients">
            <Button>
              <UsersIcon />
              Check Clients
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return (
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
      <MeetingsList clientId={client._id} />
    </RecordSection>
  );
}

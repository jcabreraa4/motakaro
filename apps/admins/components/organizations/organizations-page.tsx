'use client';

import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { Building2Icon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordSection } from '@workspace/layout/components/record-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Separator } from '@workspace/ui/components/separator';

import { InvitationsList } from '@/components/invitations/invitations-list';
import { InvoicesList } from '@/components/invoices/invoices-list';
import { MeetingsList } from '@/components/meetings/meetings-list';
import { MembershipsList } from '@/components/memberships/memberships-list';
import { OrganizationsDetails } from '@/components/organizations/organizations-details';
import { OrganizationsHeader } from '@/components/organizations/organizations-header';
import { OrganizationsMap } from '@/components/organizations/organizations-map';
import { OrganizationsNote } from '@/components/organizations/organizations-note';

interface OrganizationsPageProps {
  preloaded: Preloaded<typeof api.organizations.get>;
}

export function OrganizationsPage({ preloaded }: OrganizationsPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <OrganizationsLoaded preloaded={preloaded} />;
}

function OrganizationsLoaded({ preloaded }: OrganizationsPageProps) {
  const { setBreadcrumbs } = useHeader();

  const organization = usePreloadedQuery(preloaded);

  useEffect(() => {
    if (organization) setBreadcrumbs([{ text: organization.name }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [organization, setBreadcrumbs]);

  if (!organization) {
    return (
      <InsetSection>
        <EmptySection
          icon={Building2Icon}
          title="404 Not Found"
          description="The organization record could not be found."
        >
          <FastLink href="/motakaro/organizations">
            <Button>
              <Building2Icon />
              Check Organizations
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
          <OrganizationsHeader organization={organization} />
          <OrganizationsDetails organization={organization} />
          <OrganizationsMap organization={organization} />
          <Separator />
          <OrganizationsNote organization={organization} />
        </>
      }
    >
      <MeetingsList organizationId={organization._id} />
      <MembershipsList organization={organization} />
      <InvitationsList organization={organization} />
      <InvoicesList organization={organization} />
    </RecordSection>
  );
}

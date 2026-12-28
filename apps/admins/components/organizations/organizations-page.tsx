'use client';

import type { Preloaded } from 'convex/react';
import { Building2Icon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { Separator } from '@workspace/ui/components/separator';

import { InvitationsList } from '@/components/invitations/invitations-list';
import { InvoicesList } from '@/components/invoices/invoices-list';
import { MembershipsList } from '@/components/memberships/memberships-list';
import { OrganizationsDetails } from '@/components/organizations/organizations-details';
import { OrganizationsHeader } from '@/components/organizations/organizations-header';
import { OrganizationsMap } from '@/components/organizations/organizations-map';
import { OrganizationsNote } from '@/components/organizations/organizations-note';

interface OrganizationsPageProps {
  preloaded: Preloaded<typeof api.organizations.get>;
}

export function OrganizationsPage({ preloaded }: OrganizationsPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={Building2Icon}
      noun="Organization"
      title="Organizations"
      path="/motakaro/organizations"
      getName={(organization) => organization.name}
    >
      {(organization) => (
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
          <MembershipsList organization={organization} />
          <InvitationsList organization={organization} />
          <InvoicesList organization={organization} />
        </RecordSection>
      )}
    </RecordPage>
  );
}

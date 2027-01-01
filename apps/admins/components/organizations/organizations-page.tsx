'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { Building2Icon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';

import { InvitationsList } from '@/components/invitations/invitations-list';
import { InvoicesList } from '@/components/invoices/invoices-list';
import { MembershipsList } from '@/components/memberships/memberships-list';
import { OrganizationsDetails } from '@/components/organizations/organizations-details';
import { OrganizationsLogo } from '@/components/organizations/organizations-logo';
import { OrganizationsMap } from '@/components/organizations/organizations-map';

interface OrganizationsPageProps {
  preloaded: Preloaded<typeof api.organizations.get>;
}

export function OrganizationsPage({ preloaded }: OrganizationsPageProps) {
  const updateOrganization = useMutation(api.organizations.update);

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
          title={organization.name}
          image={<OrganizationsLogo organization={organization} />}
          details={<OrganizationsDetails organization={organization} />}
          actions={<OrganizationsMap organization={organization} />}
          note={
            <RecordNote
              value={organization.note}
              onSave={(note) => updateOrganization({ id: organization._id, note })}
            />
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

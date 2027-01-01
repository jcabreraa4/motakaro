import { useQuery } from 'convex/react';
import { Building2Icon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { OrganizationsMenu } from '@/components/organizations/organizations-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function OrganizationsRecord({ id }: { id: string }) {
  const organization = useQuery(api.organizations.get, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={organization}>
      {(organization) => (
        <AgentsRecord
          icon={Building2Icon}
          image={organization.logo}
          title={organization.name}
          description={<span className="capitalize">{organization.plan}</span>}
          isStarred={organization.starred}
          actions={<OrganizationsMenu organization={organization} />}
          onOpen={() => openRecord('organizations', organization)}
        />
      )}
    </AgentsLoader>
  );
}

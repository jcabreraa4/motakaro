'use client';

import { Building2Icon, PlusIcon } from 'lucide-react';

import { matchesWords, toWords } from '@workspace/backend/utils/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';

import { OrganizationsCreate } from '@/components/organizations/organizations-create';
import { OrganizationsTable } from '@/components/organizations/organizations-table';
import { useOrganizations } from '@/hooks/use-organizations';

const statuses = [
  { value: 'active', label: 'Actives' },
  { value: 'inactive', label: 'Inactives' }
];

export default function Page() {
  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const { organizations } = useOrganizations();

  const filtered = organizations?.filter((organization) => {
    const matchesSearch = matchesWords(toWords(organization.name, organization.slug, organization._id, organization.clerkId), searchFilter);
    const matchesStatus = statusFilter === '' || (organization.plan === 'inactive') === (statusFilter === 'inactive');
    return matchesSearch && matchesStatus;
  });

  return (
    <ListSection
      icon={Building2Icon}
      title="Organizations"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: statuses, value: statusFilter, onValueChange: setStatusFilter }}
      renderAction={(variant) => (
        <OrganizationsCreate>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Organization
          </Button>
        </OrganizationsCreate>
      )}
    >
      {(organizations) => <OrganizationsTable organizations={organizations} />}
    </ListSection>
  );
}

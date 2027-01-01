import { useRouter } from 'next/navigation';

import { Building2Icon } from 'lucide-react';

import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { OrganizationsMenu } from '@/components/organizations/organizations-menu';
import { OrganizationsStatus } from '@/components/organizations/organizations-status';

const columns = createColumns<Organization>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred: (organization) => organization.starred,
    getName: (organization) => organization.name,
    renderIcon: (organization) => (
      <Avatar className="rounded-lg">
        <AvatarImage
          src={organization.logo}
          alt={organization.name}
        />
        <AvatarFallback className="rounded-lg">
          <Building2Icon />
        </AvatarFallback>
      </Avatar>
    )
  }),
  accessor('plan', {
    header: 'Plan',
    cell: ({ getValue }) => <OrganizationsStatus plan={getValue()} />
  }),
  created(),
  updated(),
  actions((organization) => <OrganizationsMenu organization={organization} />)
]);

// Already Loaded by Sidebar
export function OrganizationsTable({ organizations }: { organizations: Organization[] }) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={[...organizations].sort((a, b) => Number(b.starred) - Number(a.starred))}
      onOpen={({ _id }) => push(`/motakaro/organizations/${_id}`)}
    />
  );
}

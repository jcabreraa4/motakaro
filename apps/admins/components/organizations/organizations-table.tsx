import { useRouter } from 'next/navigation';

import { BuildingIcon } from 'lucide-react';

import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Badge } from '@workspace/ui/components/badge';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { starredFirst } from '@workspace/ui/lib/starred-first';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { OrganizationsMenu } from '@/components/organizations/organizations-menu';

const isStarred = (organization: Organization) => organization.starred;

const columns = createColumns<Organization>(({ accessor, name, created, updated, actions }) => [
  name({
    isStarred,
    getName: (organization) => organization.name,
    renderIcon: (organization) => (
      <Avatar className="rounded-lg">
        <AvatarImage
          src={organization.logo}
          alt={organization.name}
        />
        <AvatarFallback className="rounded-lg">
          <BuildingIcon />
        </AvatarFallback>
      </Avatar>
    )
  }),
  accessor('plan', {
    header: 'Plan',
    cell: ({ getValue }) => (
      <Badge
        variant={getValue() === 'inactive' ? 'outline' : 'secondary'}
        className="capitalize"
      >
        {getValue()}
      </Badge>
    )
  }),
  created(),
  updated(),
  actions((organization) => <OrganizationsMenu organization={organization} />)
]);

export function OrganizationsTable({ organizations }: { organizations: Organization[] }) {
  const { push } = useRouter();

  return (
    <DataTable
      columns={columns}
      records={starredFirst(organizations, isStarred)}
      onOpen={({ _id }) => push(`/motakaro/organizations/${_id}`)}
    />
  );
}

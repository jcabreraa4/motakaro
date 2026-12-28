import { useRouter } from 'next/navigation';

import { BuildingIcon } from 'lucide-react';

import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { OrganizationsMenu } from '@/components/organizations/organizations-menu';

const variants = {
  inactive: 'outline',
  rollout: 'motakaro',
  scaling: 'default'
} as const;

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
          <BuildingIcon />
        </AvatarFallback>
      </Avatar>
    )
  }),
  accessor('plan', {
    header: 'Plan',
    cell: ({ row }) => (
      <StatusBadge
        status={row.original.plan}
        variant={variants[row.original.plan]}
      />
    )
  }),
  created(),
  updated(),
  actions((organization) => <OrganizationsMenu organization={organization} />)
]);

// Complete, Since the Sidebar Already Loads All of Them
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

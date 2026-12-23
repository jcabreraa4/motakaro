import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { BuildingIcon } from 'lucide-react';

import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Badge } from '@workspace/ui/components/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

function OrganizationsRow({ organization }: { organization: Organization }) {
  const router = useRouter();

  return (
    <TableRow
      onClick={() => router.push(`/organizations/${organization.slug}/overview`)}
      className="h-12 cursor-pointer"
    >
      <TableCell className="w-12.5">
        <Avatar className="rounded-lg">
          <AvatarImage
            src={organization.logo}
            alt={organization.name}
          />
          <AvatarFallback className="rounded-lg">
            <BuildingIcon />
          </AvatarFallback>
        </Avatar>
      </TableCell>
      <TableCell className="font-medium">
        <div className="w-35 max-w-120 truncate md:w-fit">{organization.name}</div>
      </TableCell>
      <TableCell>
        <Badge
          variant="secondary"
          className="capitalize"
        >
          {organization.plan}
        </Badge>
      </TableCell>
      <TableCell className="hidden text-muted-foreground lg:table-cell">{format(new Date(organization._creationTime), 'MMM dd, yyyy')}</TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">{format(new Date(organization.updated), 'MMM dd, yyyy')}</TableCell>
    </TableRow>
  );
}

export function OrganizationsTable({ organizations }: { organizations: Organization[] }) {
  const starredOrganizations = organizations.filter((organization) => organization.starred);
  const nonStarredOrganizations = organizations.filter((organization) => !organization.starred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead className="hidden lg:table-cell">Created</TableHead>
            <TableHead className="hidden md:table-cell">Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...starredOrganizations, ...nonStarredOrganizations].map((organization) => (
            <OrganizationsRow
              key={organization._id}
              organization={organization}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

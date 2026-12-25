import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { format } from 'date-fns';
import { BuildingIcon, ExternalLinkIcon, MoreHorizontalIcon, PenIcon, StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { OrganizationsUpdate } from '@/components/organizations/organizations-update';

function OrganizationsRow({ organization }: { organization: Organization }) {
  const router = useRouter();
  const updateOrganization = useMutation(api.organizations.update);

  function openInternally() {
    router.push(`/motakaro/organizations/${organization._id}`);
  }

  function openExternally() {
    window.open(`/motakaro/organizations/${organization._id}`, '_blank');
  }

  function handleUpdate() {
    updateOrganization({ id: organization._id, starred: !organization.starred })
      .then(() => toast.success(organization.starred ? 'Organization unstarred successfully.' : 'Organization starred successfully.'))
      .catch(showError);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5"
      >
        <Avatar className="rounded-lg">
          <AvatarImage
            src={organization.logo}
            alt={organization.name}
          />
          <AvatarFallback className="rounded-lg">
            <BuildingIcon />
          </AvatarFallback>
          {organization.starred && <StarIcon className="absolute -right-1.5 -bottom-1.5 z-10 size-4.5 fill-yellow-500 text-background" />}
        </Avatar>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{organization.name}</div>
      </TableCell>
      <TableCell onClick={openInternally}>
        <Badge
          variant={organization.plan === 'inactive' ? 'outline' : 'secondary'}
          className="capitalize"
        >
          {organization.plan}
        </Badge>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground lg:table-cell"
      >
        {format(new Date(organization._creationTime), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {format(new Date(organization.updated), 'MMM dd, yyyy')}
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 cursor-pointer"
            >
              <MoreHorizontalIcon />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-fit"
          >
            <OrganizationsUpdate organization={organization}>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={(e) => e.preventDefault()}
              >
                <PenIcon />
                Update Organization
              </DropdownMenuItem>
            </OrganizationsUpdate>
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={(e) => {
                e.preventDefault();
                handleUpdate();
              }}
            >
              {organization.starred ? <StarOffIcon /> : <StarIcon />}
              {organization.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={openExternally}
              className="cursor-pointer"
            >
              <ExternalLinkIcon />
              Open in a new Tab
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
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
            <TableHead className="text-right">Actions</TableHead>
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

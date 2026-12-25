import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { CrownIcon, MoreHorizontalIcon, PenIcon, PlusIcon, TrashIcon, UserRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Membership, Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';

import { ClientsUpdate } from '@/components/clients/clients-update';
import { MembershipsInvite } from '@/components/memberships/memberships-invite';
import { MembershipsRemove } from '@/components/memberships/memberships-remove';

interface MembershipsItemProps {
  client: Client & Pick<Membership, 'role'>;
  organization: Organization;
}

function MembershipsItem({ client, organization }: MembershipsItemProps) {
  return (
    <div className="flex items-center gap-2 rounded-md pr-1 hover:bg-muted">
      <FastLink
        href={`/motakaro/clients/${client._id}`}
        className="flex min-w-0 flex-1 items-center gap-3 p-2"
      >
        <Avatar>
          <AvatarImage
            src={client.avatar}
            alt={client.name}
          />
          <AvatarFallback>
            <UserRoundIcon />
          </AvatarFallback>
          {client.role === 'org:admin' && (
            <CrownIcon
              aria-label="Admin"
              className="absolute -right-1.5 -bottom-1.5 z-10 size-4.5 fill-yellow-500 text-background"
            />
          )}
        </Avatar>
        <div className="grid min-w-0 text-sm">
          <span className="truncate font-medium">{`${client.name} ${client.surname}`}</span>
          <span className="truncate text-muted-foreground">{client.email}</span>
        </div>
      </FastLink>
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
          <ClientsUpdate
            client={client}
            organization={organization}
          >
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={(e) => e.preventDefault()}
            >
              <PenIcon />
              Update Client
            </DropdownMenuItem>
          </ClientsUpdate>
          <MembershipsRemove
            client={client}
            organization={organization}
          >
            <DropdownMenuItem
              className="cursor-pointer"
              onSelect={(e) => e.preventDefault()}
            >
              <TrashIcon />
              Remove Client
            </DropdownMenuItem>
          </MembershipsRemove>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function MembershipsList({ organization }: { organization: Organization }) {
  const clients = useQuery(api.memberships.list, { organizationId: organization._id });

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between pl-2">
        <h2 className="font-medium select-none">Clients</h2>
        <MembershipsInvite organization={organization}>
          <Button
            variant="ghost"
            size="sm"
          >
            <PlusIcon />
            Invite Client
          </Button>
        </MembershipsInvite>
      </div>
      {clients?.length === 0 && <p className="px-2 text-sm text-muted-foreground">Nobody has joined yet.</p>}
      {clients?.map((client) => (
        <MembershipsItem
          key={client._id}
          client={client}
          organization={organization}
        />
      ))}
    </section>
  );
}

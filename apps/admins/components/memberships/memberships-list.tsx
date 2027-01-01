import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { CrownIcon, PenIcon, PlusIcon, TrashIcon, UserRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Membership, Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Button } from '@workspace/ui/components/button';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

import { ClientsInvite } from '@/components/clients/clients-invite';
import { ClientsUpdate } from '@/components/clients/clients-update';
import { MembershipsRemove } from '@/components/memberships/memberships-remove';

interface MembershipsItemProps {
  client: Client & Pick<Membership, 'role'>;
  organization: Organization;
}

function MembershipsItem({ client, organization }: MembershipsItemProps) {
  return (
    <ListItem
      media={
        <ItemMedia>
          <Avatar size="lg">
            <AvatarImage
              src={client.avatar}
              alt={client.name}
            />
            <AvatarFallback>
              <UserRoundIcon />
            </AvatarFallback>
            {client.role === 'org:admin' && (
              <CornerIcon
                icon={CrownIcon}
                label="Admin"
              />
            )}
          </Avatar>
        </ItemMedia>
      }
      title={`${client.name} ${client.surname}`}
      description={client.email}
      actions={
        <ActionsMenu>
          <ClientsUpdate
            client={client}
            organization={organization}
          >
            <ActionsItem
              icon={PenIcon}
              label="Update Client"
              isKeptOpen
            />
          </ClientsUpdate>
          <MembershipsRemove
            client={client}
            organization={organization}
          >
            <ActionsItem
              icon={TrashIcon}
              label="Remove Client"
              isKeptOpen
            />
          </MembershipsRemove>
        </ActionsMenu>
      }
      trigger={<FastLink href={`/motakaro/clients/${client._id}`} />}
    />
  );
}

export function MembershipsList({ organization }: { organization: Organization }) {
  const clients = useQuery(api.memberships.list, { organizationId: organization._id });

  return (
    <TitledSection
      title="Clients"
      action={
        <ClientsInvite organization={organization}>
          <Button
            variant="ghost"
            size="sm"
          >
            <PlusIcon />
            Invite Client
          </Button>
        </ClientsInvite>
      }
    >
      {clients?.length === 0 && <EmptyText noun="clients" />}
      <ItemGroup>
        {clients?.map((client) => (
          <MembershipsItem
            key={client._id}
            client={client}
            organization={organization}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

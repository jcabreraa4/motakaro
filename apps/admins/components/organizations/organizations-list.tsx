import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { Building2Icon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

import { OrganizationsStatus } from '@/components/organizations/organizations-status';

export function OrganizationsList({ client }: { client: Client }) {
  const organizations = useQuery(api.organizations.list, { clientId: client._id });

  return (
    <TitledSection title="Organizations">
      {organizations?.length === 0 && <EmptyText noun="organizations" />}
      <ItemGroup>
        {organizations?.map((organization) => (
          <ListItem
            key={organization._id}
            media={
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarImage
                    src={organization.logo}
                    alt={organization.name}
                  />
                  <AvatarFallback>
                    <Building2Icon />
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
            }
            title={organization.name}
            actions={<OrganizationsStatus plan={organization.plan} />}
            trigger={<FastLink href={`/motakaro/organizations/${organization._id}`} />}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { BuildingIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

export function OrganizationsList({ client }: { client: Client }) {
  const organizations = useQuery(api.organizations.list, { clientId: client._id });

  return (
    <TitledSection title="Organizations">
      {organizations?.length === 0 && <p className="text-sm text-muted-foreground">There are no organizations.</p>}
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
                    <BuildingIcon />
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
            }
            title={organization.name}
            description={<span className="capitalize">{organization.plan}</span>}
            trigger={<FastLink href={`/motakaro/organizations/${organization._id}`} />}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

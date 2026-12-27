import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { CrownIcon, MailIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

import { InvitationsMenu } from '@/components/invitations/invitations-menu';

export function InvitationsList({ organization }: { organization: Organization }) {
  const invitations = useQuery(api.invitations.list, { organizationId: organization._id });

  if (!invitations?.length) return null;

  return (
    <TitledSection title="Invitations">
      <ItemGroup>
        {invitations.map((invitation) => (
          <ListItem
            key={invitation._id}
            media={
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>
                    <MailIcon className="size-4" />
                  </AvatarFallback>
                  {invitation.role === 'org:admin' && (
                    <CornerIcon
                      icon={CrownIcon}
                      label="Admin"
                    />
                  )}
                </Avatar>
              </ItemMedia>
            }
            title={invitation.email}
            description={`Expires ${format(new Date(invitation.expires), 'MMM dd, yyyy')}`}
            actions={
              <InvitationsMenu
                invitation={invitation}
                organization={organization}
              />
            }
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

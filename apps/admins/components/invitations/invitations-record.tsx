import { useQuery } from 'convex/react';
import { MailIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { InvitationsMenu } from '@/components/invitations/invitations-menu';
import { useOrganizations } from '@/hooks/use-organizations';

export function InvitationsRecord({ id }: { id: string }) {
  const invitation = useQuery(api.invitations.get, { id });
  const { organizations } = useOrganizations();

  return (
    <AgentsLoader record={invitation}>
      {(invitation) => {
        const organization = organizations?.find((organization) => organization._id === invitation.organizationId);

        return (
          <AgentsRecord
            icon={MailIcon}
            title={invitation.email}
            description={organization?.name}
            actions={
              organization && (
                <InvitationsMenu
                  invitation={invitation}
                  organization={organization}
                />
              )
            }
          />
        );
      }}
    </AgentsLoader>
  );
}

import { TrashIcon } from 'lucide-react';

import type { Invitation, Organization } from '@workspace/backend/schema';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';

import { InvitationsRemove } from '@/components/invitations/invitations-remove';

interface InvitationsMenuProps {
  invitation: Invitation;
  organization: Organization;
}

export function InvitationsMenu({ invitation, organization }: InvitationsMenuProps) {
  return (
    <ActionsMenu>
      <InvitationsRemove
        invitation={invitation}
        organization={organization}
      >
        <ActionsItem
          icon={TrashIcon}
          label="Remove Invitation"
          isKeptOpen
        />
      </InvitationsRemove>
    </ActionsMenu>
  );
}

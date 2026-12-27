import { TrashIcon } from 'lucide-react';

import type { Invitation, Organization } from '@workspace/backend/schema';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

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
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <TrashIcon />
          Remove Invitation
        </DropdownMenuItem>
      </InvitationsRemove>
    </ActionsMenu>
  );
}

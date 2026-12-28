import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Invitation, Organization } from '@workspace/backend/schema';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface InvitationsRemoveProps {
  invitation: Invitation;
  organization: Organization;
  children: React.ReactNode;
}

export function InvitationsRemove({ invitation, organization, children }: InvitationsRemoveProps) {
  const removeInvitation = useAction(api.invitations.remove);

  return (
    <RemoveDialog
      noun="Invitation"
      action="Remove"
      description={`${invitation.email} will no longer be able to join ${organization.name}.`}
      onRemove={() => removeInvitation({ clerkId: invitation.clerkId, organizationClerkId: organization.clerkId })}
    >
      {children}
    </RemoveDialog>
  );
}

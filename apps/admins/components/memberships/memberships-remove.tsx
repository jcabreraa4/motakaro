import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Organization } from '@workspace/backend/schema';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface MembershipsRemoveProps {
  client: Client;
  organization: Organization;
  children: React.ReactNode;
}

export function MembershipsRemove({ client, organization, children }: MembershipsRemoveProps) {
  const removeMembership = useAction(api.memberships.remove);

  return (
    <RemoveDialog
      noun="Client"
      action="Remove"
      description={`${client.email} will lose access to ${organization.name}. Their account will not be deleted.`}
      onRemove={() => removeMembership({ clientClerkId: client.clerkId, organizationClerkId: organization.clerkId })}
    >
      {children}
    </RemoveDialog>
  );
}

import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Membership, Organization } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';

import { MembershipsRole } from '@/components/memberships/memberships-role';
import { OrganizationsSelect } from '@/components/organizations/organizations-select';

interface ClientsInviteProps {
  organization?: Organization; // Chosen When Missing
  children: React.ReactNode;
}

export function ClientsInvite({ organization, children }: ClientsInviteProps) {
  const createInvitation = useAction(api.invitations.create);

  return (
    <RecordSheet
      noun="Client"
      action="invite"
      original={{ organizationClerkId: organization?.clerkId ?? '', email: '', role: 'org:member' as Membership['role'] }}
      isValid={(info) => !!info.organizationClerkId && !!info.email.trim()}
      onSave={(info) => createInvitation({ ...info, email: info.email.trim() })}
      trigger={children}
    >
      {(info, setInfo) => (
        <>
          {!organization && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="organization">Organization</Label>
              <OrganizationsSelect
                id="organization"
                value={info.organizationClerkId}
                onValueChange={(organizationClerkId) => setInfo({ ...info, organizationClerkId })}
              />
            </div>
          )}
          <TextField
            label="Email"
            placeholder="m@example.com"
            value={info.email}
            onValueChange={(email) => setInfo({ ...info, email })}
          />
          <div className="flex flex-col gap-2">
            <Label>Role</Label>
            <MembershipsRole
              value={info.role}
              onValueChange={(role) => setInfo({ ...info, role })}
            />
          </div>
        </>
      )}
    </RecordSheet>
  );
}

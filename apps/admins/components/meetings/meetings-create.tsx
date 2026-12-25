import { useState } from 'react';

import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { type BookingData, CreateDialog } from '@workspace/meetings/components/create-dialog';
import { Label } from '@workspace/ui/components/label';

import { ClientsSelect } from '@/components/clients/clients-select';
import { OrganizationsSelect } from '@/components/organizations/organizations-select';
import { useOrganizations } from '@/hooks/use-organizations';

const emptyInfo = { organizationClerkId: '', clientId: '' as Id<'clients'> | '' };

export function MeetingsCreate({ children }: { children: React.ReactNode }) {
  const loadSlots = useAction(api.meetings.slots);
  const createMeeting = useAction(api.meetings.create);

  const { organizations, activeOrganization } = useOrganizations();

  const [info, setInfo] = useState(emptyInfo);

  // Motakaro Has to Choose the Organization
  const organization = activeOrganization ?? organizations?.find((organization) => organization.clerkId === info.organizationClerkId);

  async function handleCreate(booking: BookingData) {
    if (!organization || !info.clientId) return;
    await createMeeting({ ...booking, clientId: info.clientId, organizationId: organization._id });
    setInfo(emptyInfo);
  }

  return (
    <CreateDialog
      loadSlots={loadSlots}
      onCreate={handleCreate}
      disabled={!organization || !info.clientId}
      fields={
        <>
          {!activeOrganization && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="organization">Organization</Label>
              <OrganizationsSelect
                id="organization"
                value={info.organizationClerkId}
                onValueChange={(value) => setInfo({ organizationClerkId: value, clientId: '' })}
              />
            </div>
          )}
          <div className={activeOrganization ? 'flex flex-col gap-2 md:col-span-2' : 'flex flex-col gap-2'}>
            <Label htmlFor="client">Client</Label>
            <ClientsSelect
              id="client"
              organizationId={organization?._id}
              value={info.clientId}
              onValueChange={(clientId) => setInfo({ ...info, clientId })}
            />
          </div>
        </>
      }
    >
      {children}
    </CreateDialog>
  );
}

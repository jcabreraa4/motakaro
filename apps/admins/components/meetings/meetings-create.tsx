import { useState } from 'react';

import { useAction, useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { hasWords, toWords } from '@workspace/backend/utils/words';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { CreateDialog } from '@workspace/meetings/components/create-dialog';
import { type Guest, GuestsField } from '@workspace/meetings/components/guests-field';
import { Label } from '@workspace/ui/components/label';

import { OrganizationsSelect } from '@/components/organizations/organizations-select';
import { useOrganizations } from '@/hooks/use-organizations';

interface MeetingsCreateProps {
  guest?: Guest; // Selected from the Start
  children: React.ReactNode;
}

export function MeetingsCreate({ guest, children }: MeetingsCreateProps) {
  const loadSlots = useAction(api.meetings.slots);
  const createMeeting = useAction(api.meetings.create);

  const { organizations, activeOrganization } = useOrganizations();

  const emptyInfo = { organizationClerkId: '', guests: guest ? [guest] : [] };

  const [info, setInfo] = useState(emptyInfo);
  const [search, setSearch] = useState('');

  // Empty for People from Outside
  const organization = activeOrganization ?? organizations?.find((organization) => organization.clerkId === info.organizationClerkId);
  const clients = useQuery(api.memberships.list, organization ? { organizationId: organization._id } : 'skip');
  const { records: people } = usePages(api.people.browse, !organization && search ? { search } : 'skip');
  const known = (organization ? clients : people)?.flatMap((guest) => (guest.email ? { name: getPersonName(guest), email: guest.email.toLowerCase() } : []));
  const options = known?.filter(({ name, email }) => hasWords(toWords(name, email), search));

  // Removes the Previous Clients
  function handleOrganization(organizationClerkId: string) {
    setInfo({ organizationClerkId, guests: info.guests.filter((guest) => !known?.some(({ email }) => email === guest.email)) });
  }

  return (
    <CreateDialog
      loadSlots={loadSlots}
      onOpen={() => setInfo(emptyInfo)}
      onCreate={(booking) => createMeeting({ ...booking, guests: info.guests.map(({ email }) => email), organizationId: organization?._id })}
      disabled={!info.guests.length}
      fields={
        <>
          {!activeOrganization && (
            // Width of the Calendar
            <div className="flex w-full flex-col gap-2 md:w-62.5">
              <Label htmlFor="organization">Organization</Label>
              <OrganizationsSelect
                id="organization"
                value={info.organizationClerkId}
                onValueChange={handleOrganization}
              />
            </div>
          )}
          <GuestsField
            value={info.guests}
            onValueChange={(guests) => setInfo({ ...info, guests })}
            options={options}
            onSearch={setSearch}
            className="min-w-full flex-1 md:min-w-0"
          />
        </>
      }
    >
      {children}
    </CreateDialog>
  );
}

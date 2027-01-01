import { useState } from 'react';

import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { CreateDialog } from '@workspace/meetings/components/create-dialog';
import { type Guest, GuestsField } from '@workspace/meetings/components/guests-field';

export function MeetingsCreate({ children }: { children: React.ReactNode }) {
  const loadSlots = useAction(api.meetings.clientSlots);
  const createMeeting = useAction(api.meetings.clientCreate);

  const [guests, setGuests] = useState<Guest[]>([]);

  return (
    <CreateDialog
      loadSlots={loadSlots}
      onOpen={() => setGuests([])}
      onCreate={(booking) => createMeeting({ ...booking, guests: guests.map(({ email }) => email) })}
      fields={
        <GuestsField
          value={guests}
          onValueChange={setGuests}
          className="w-full"
        />
      }
    >
      {children}
    </CreateDialog>
  );
}

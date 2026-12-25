import { useCallback } from 'react';

import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientMeeting } from '@workspace/backend/schema';
import { RescheduleDialog } from '@workspace/meetings/components/reschedule-dialog';

interface MeetingsRescheduleProps {
  meeting: ClientMeeting;
  children: React.ReactNode;
}

export function MeetingsReschedule({ meeting, children }: MeetingsRescheduleProps) {
  const listSlots = useAction(api.meetings.clientSlots);
  const rescheduleMeeting = useAction(api.meetings.clientReschedule);

  const loadSlots = useCallback((range: { start: number; end: number }) => listSlots({ ...range, id: meeting._id }), [listSlots, meeting._id]);

  return (
    <RescheduleDialog
      meeting={meeting}
      loadSlots={loadSlots}
      onReschedule={(start, reason) => rescheduleMeeting({ id: meeting._id, start, reason })}
    >
      {children}
    </RescheduleDialog>
  );
}

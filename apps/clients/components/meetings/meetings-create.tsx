import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { CreateDialog } from '@workspace/meetings/components/create-dialog';

export function MeetingsCreate({ children }: { children: React.ReactNode }) {
  const loadSlots = useAction(api.meetings.clientSlots);
  const createMeeting = useAction(api.meetings.clientCreate);

  return (
    <CreateDialog
      loadSlots={loadSlots}
      onCreate={createMeeting}
    >
      {children}
    </CreateDialog>
  );
}

import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { CancelDialog } from '@workspace/meetings/components/cancel-dialog';

interface MeetingsCancelProps {
  meeting: Meeting;
  children: React.ReactNode;
}

export function MeetingsCancel({ meeting, children }: MeetingsCancelProps) {
  const cancelMeeting = useAction(api.meetings.cancel);

  return <CancelDialog onCancel={(reason) => cancelMeeting({ id: meeting._id, reason })}>{children}</CancelDialog>;
}

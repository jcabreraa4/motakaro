import { useAction } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientMeeting } from '@workspace/backend/schema';
import { CancelDialog } from '@workspace/meetings/components/cancel-dialog';

interface MeetingsCancelProps {
  meeting: ClientMeeting;
  children: React.ReactNode;
}

export function MeetingsCancel({ meeting, children }: MeetingsCancelProps) {
  const cancelMeeting = useAction(api.meetings.clientCancel);

  return <CancelDialog onCancel={(reason) => cancelMeeting({ id: meeting._id, reason })}>{children}</CancelDialog>;
}

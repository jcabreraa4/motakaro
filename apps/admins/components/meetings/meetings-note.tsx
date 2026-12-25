import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function MeetingsNote({ meeting }: { meeting: Meeting }) {
  const updateMeeting = useMutation(api.meetings.update);

  function handleNote(note: string) {
    updateMeeting({ id: meeting._id, note }).catch(() => toast.error('An internal error has occurred.'));
  }

  return (
    <InlineField
      multiline
      label="Note"
      value={meeting.note}
      placeholder="What was discussed and what comes next?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed"
    />
  );
}

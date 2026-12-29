import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function MeetingsNote({ meeting }: { meeting: Meeting }) {
  const updateMeeting = useMutation(api.meetings.update);

  function handleNote(note: string) {
    updateMeeting({ id: meeting._id, note }).catch(showError);
  }

  return (
    <InlineField
      isMultiline
      label="Note"
      value={meeting.note}
      placeholder="What was discussed and what comes next?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed"
    />
  );
}

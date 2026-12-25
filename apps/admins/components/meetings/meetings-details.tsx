import { format } from 'date-fns';

import type { Meeting } from '@workspace/backend/schema';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

export function MeetingsDetails({ meeting }: { meeting: Meeting }) {
  const reason = meeting.cancellation || meeting.rejection || meeting.rescheduling;

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Status">
        <MeetingsStatus status={meeting.status} />
      </DetailRow>
      <DetailRow label="Date">{format(new Date(meeting.start), 'EEEE, MMM dd, yyyy')}</DetailRow>
      <DetailRow label="Time">
        {format(new Date(meeting.start), 'HH:mm')} - {format(new Date(meeting.end), 'HH:mm')}
      </DetailRow>
      <DetailRow label="Organizer">
        <p className="truncate">{meeting.organizer}</p>
      </DetailRow>
      {meeting.website && (
        <DetailRow label="Website">
          <p className="truncate">{meeting.website}</p>
        </DetailRow>
      )}
      {meeting.attribution && <DetailRow label="Attribution">{meeting.attribution}</DetailRow>}
      {reason && <DetailRow label="Reason">{reason}</DetailRow>}
    </section>
  );
}

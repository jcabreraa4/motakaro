import { format } from 'date-fns';

import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

interface MeetingsDetailsProps {
  meeting: MeetingData;
  children?: React.ReactNode;
}

export function MeetingsDetails({ meeting, children }: MeetingsDetailsProps) {
  const reason = meeting.cancellation || meeting.rejection || meeting.rescheduling;

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Status">
        <div className="px-2">
          <MeetingsStatus status={meeting.status} />
        </div>
      </DetailRow>
      <DetailRow label="Date">
        <p className="px-2">{format(new Date(meeting.start), 'EEEE, MMM dd, yyyy')}</p>
      </DetailRow>
      <DetailRow label="Time">
        <p className="px-2">
          {format(new Date(meeting.start), 'HH:mm')} - {format(new Date(meeting.end), 'HH:mm')}
        </p>
      </DetailRow>
      <DetailRow label="Organizer">
        <p className="truncate px-2">{meeting.organizer}</p>
      </DetailRow>
      {meeting.website && (
        <DetailRow label="Website">
          <p className="truncate px-2">{meeting.website}</p>
        </DetailRow>
      )}
      {reason && (
        <DetailRow label="Reason">
          <p className="px-2 py-2 wrap-break-word">{reason}</p>
        </DetailRow>
      )}
      {children}
    </section>
  );
}

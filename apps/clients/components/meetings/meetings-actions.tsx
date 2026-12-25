import { CalendarClockIcon, CalendarXIcon, VideoIcon } from 'lucide-react';

import type { ClientMeeting } from '@workspace/backend/schema';
import { isNext } from '@workspace/meetings/utils/is-next';
import { Button } from '@workspace/ui/components/button';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';

export function MeetingsActions({ meeting }: { meeting: ClientMeeting }) {
  if (!isNext(meeting)) return null;

  return (
    <section className="grid grid-cols-2 gap-2">
      {meeting.link && (
        <Button
          className="col-span-2"
          onClick={() => window.open(meeting.link, '_blank')}
        >
          <VideoIcon />
          Join Meeting
        </Button>
      )}
      <MeetingsReschedule meeting={meeting}>
        <Button variant="outline">
          <CalendarClockIcon />
          Reschedule
        </Button>
      </MeetingsReschedule>
      <MeetingsCancel meeting={meeting}>
        <Button variant="outline">
          <CalendarXIcon />
          Cancel
        </Button>
      </MeetingsCancel>
    </section>
  );
}

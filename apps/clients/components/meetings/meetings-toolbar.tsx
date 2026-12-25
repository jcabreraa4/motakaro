import { CalendarClockIcon, CalendarXIcon, VideoIcon } from 'lucide-react';

import type { ClientMeeting } from '@workspace/backend/schema';
import { isNext } from '@workspace/meetings/utils/is-next';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';

export function MeetingsToolbar({ meeting }: { meeting: ClientMeeting }) {
  return (
    <section className="flex items-center gap-1">
      <ToolbarButton
        icon={VideoIcon}
        label="Join"
        disabled={!meeting.link || !isNext(meeting)}
        onClick={() => window.open(meeting.link, '_blank')}
      />
      <MeetingsReschedule meeting={meeting}>
        <ToolbarButton
          icon={CalendarClockIcon}
          label="Reschedule"
          disabled={!isNext(meeting)}
        />
      </MeetingsReschedule>
      <MeetingsCancel meeting={meeting}>
        <ToolbarButton
          icon={CalendarXIcon}
          label="Cancel"
          disabled={!isNext(meeting)}
        />
      </MeetingsCancel>
    </section>
  );
}

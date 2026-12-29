import { CalendarClockIcon, CalendarXIcon, VideoIcon } from 'lucide-react';

import type { ClientMeeting } from '@workspace/backend/schema';
import { isNext } from '@workspace/meetings/utils/is-next';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';

export function MeetingsMenu({ meeting }: { meeting: ClientMeeting }) {
  return (
    <ActionsMenu>
      {meeting.link && isNext(meeting) && (
        <ActionsItem
          icon={VideoIcon}
          label="Join Meeting"
          onClick={() => window.open(meeting.link, '_blank')}
        />
      )}
      <ActionsOpen path={`/meetings/${meeting._id}`} />
      {isNext(meeting) && (
        <>
          <DropdownMenuSeparator />
          <MeetingsReschedule meeting={meeting}>
            <ActionsItem
              icon={CalendarClockIcon}
              label="Reschedule Meeting"
              isKeptOpen
            />
          </MeetingsReschedule>
          <MeetingsCancel meeting={meeting}>
            <ActionsItem
              icon={CalendarXIcon}
              label="Cancel Meeting"
              isKeptOpen
            />
          </MeetingsCancel>
        </>
      )}
    </ActionsMenu>
  );
}

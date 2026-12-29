import { useMutation } from 'convex/react';
import { CalendarClockIcon, CalendarXIcon, PenIcon, VideoIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { isNext } from '@workspace/meetings/utils/is-next';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';
import { MeetingsUpdate } from '@/components/meetings/meetings-update';
import { useLocation } from '@/hooks/use-location';

export function MeetingsMenu({ meeting }: { meeting: Meeting }) {
  const { base } = useLocation();
  const updateMeeting = useMutation(api.meetings.update);

  return (
    <ActionsMenu>
      {meeting.link && isNext(meeting) && (
        <ActionsItem
          icon={VideoIcon}
          label="Join Meeting"
          onClick={() => window.open(meeting.link, '_blank')}
        />
      )}
      <MeetingsUpdate meeting={meeting}>
        <ActionsItem
          icon={PenIcon}
          label="Update Meeting"
          isKeptOpen
        />
      </MeetingsUpdate>
      <ActionsStar
        noun="Meeting"
        isStarred={meeting.starred}
        onUpdate={(starred) => updateMeeting({ id: meeting._id, starred })}
      />
      <ActionsOpen path={`${base}/meetings/${meeting._id}`} />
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

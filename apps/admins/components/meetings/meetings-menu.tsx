import { useMutation } from 'convex/react';
import { CalendarClockIcon, CalendarXIcon, ExternalLinkIcon, MoreHorizontalIcon, PenIcon, StarIcon, StarOffIcon, VideoIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { isNext } from '@workspace/meetings/utils/is-next';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';
import { MeetingsUpdate } from '@/components/meetings/meetings-update';
import { useLocation } from '@/hooks/use-location';

export function MeetingsMenu({ meeting }: { meeting: Meeting }) {
  const { base } = useLocation();
  const updateMeeting = useMutation(api.meetings.update);

  function openExternally() {
    window.open(`${base}/meetings/${meeting._id}`, '_blank');
  }

  function handleUpdate() {
    updateMeeting({ id: meeting._id, starred: !meeting.starred })
      .then(() => toast.success(meeting.starred ? 'Meeting unstarred successfully.' : 'Meeting starred successfully.'))
      .catch(showError);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 cursor-pointer"
        >
          <MoreHorizontalIcon />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-fit"
      >
        {meeting.link && isNext(meeting) && (
          <DropdownMenuItem
            onClick={() => window.open(meeting.link, '_blank')}
            className="cursor-pointer"
          >
            <VideoIcon />
            Join Meeting
          </DropdownMenuItem>
        )}
        <MeetingsUpdate meeting={meeting}>
          <DropdownMenuItem
            className="cursor-pointer"
            onSelect={(e) => e.preventDefault()}
          >
            <PenIcon />
            Update Meeting
          </DropdownMenuItem>
        </MeetingsUpdate>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            handleUpdate();
          }}
        >
          {meeting.starred ? <StarOffIcon /> : <StarIcon />}
          {meeting.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={openExternally}
          className="cursor-pointer"
        >
          <ExternalLinkIcon />
          Open in a new Tab
        </DropdownMenuItem>
        {isNext(meeting) && (
          <>
            <DropdownMenuSeparator />
            <MeetingsReschedule meeting={meeting}>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={(e) => e.preventDefault()}
              >
                <CalendarClockIcon />
                Reschedule Meeting
              </DropdownMenuItem>
            </MeetingsReschedule>
            <MeetingsCancel meeting={meeting}>
              <DropdownMenuItem
                className="cursor-pointer"
                onSelect={(e) => e.preventDefault()}
              >
                <CalendarXIcon />
                Cancel Meeting
              </DropdownMenuItem>
            </MeetingsCancel>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

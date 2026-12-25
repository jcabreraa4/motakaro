import { CalendarClockIcon, CalendarXIcon, ExternalLinkIcon, MoreHorizontalIcon, VideoIcon } from 'lucide-react';

import type { ClientMeeting } from '@workspace/backend/schema';
import { isNext } from '@workspace/meetings/utils/is-next';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';

export function MeetingsMenu({ meeting }: { meeting: ClientMeeting }) {
  function openExternally() {
    window.open(`/meetings/${meeting._id}`, '_blank');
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

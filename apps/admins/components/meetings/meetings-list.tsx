import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { HeadsetIcon, StarIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';

export function MeetingsList({ organization }: { organization: Organization }) {
  const meetings = useQuery(api.meetings.list, { organizationId: organization._id });
  const nextMeetings = meetings && sortMeetings(meetings).nextMeetings;

  return (
    <section className="flex flex-col gap-2">
      <h2 className="pl-2 font-medium select-none">Meetings</h2>
      {nextMeetings?.length === 0 && <p className="px-2 text-sm text-muted-foreground">There are no upcoming meetings.</p>}
      {nextMeetings?.map((meeting) => (
        <div
          key={meeting._id}
          className="flex items-center gap-2 rounded-md pr-1 hover:bg-muted"
        >
          <FastLink
            href={`/motakaro/meetings/${meeting._id}`}
            className="flex min-w-0 flex-1 items-center gap-3 p-2"
          >
            <Avatar>
              <AvatarFallback>
                <HeadsetIcon className="size-4" />
              </AvatarFallback>
              {meeting.starred && <StarIcon className="absolute -right-1.5 -bottom-1.5 z-10 size-4.5 fill-yellow-500 text-background" />}
            </Avatar>
            <div className="grid min-w-0 text-sm">
              <span className="truncate font-medium">{meeting.name || 'Untitled Meeting'}</span>
              <span className="truncate text-muted-foreground">{format(new Date(meeting.start), 'MMM dd, yyyy · HH:mm')}</span>
            </div>
          </FastLink>
          <MeetingsMenu meeting={meeting} />
        </div>
      ))}
    </section>
  );
}

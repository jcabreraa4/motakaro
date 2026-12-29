import { format, formatDistanceToNow } from 'date-fns';
import { ArrowRightIcon, CalendarIcon, ClockIcon, type LucideIcon, UsersIcon, VideoIcon } from 'lucide-react';

import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { Button } from '@workspace/ui/components/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/components/card';

function NextDetail({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
      <Icon className="size-4 shrink-0" />
      <span className="truncate">{children}</span>
    </div>
  );
}

interface MeetingsNextProps {
  meeting: MeetingData;
  onOpen: () => void;
}

export function MeetingsNext({ meeting, onOpen }: MeetingsNextProps) {
  return (
    <Card className="shrink-0">
      <CardHeader>
        <CardDescription>{meeting.status === 'ongoing' ? 'Happening now' : `Next meeting ${formatDistanceToNow(new Date(meeting.start), { addSuffix: true })}`}</CardDescription>
        <CardTitle className="text-xl">{meeting.name || 'Untitled Meeting'}</CardTitle>
        <CardAction>
          <MeetingsStatus status={meeting.status} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <NextDetail icon={CalendarIcon}>{format(new Date(meeting.start), 'EEEE, MMMM d')}</NextDetail>
        <NextDetail icon={ClockIcon}>
          {format(new Date(meeting.start), 'HH:mm')} - {format(new Date(meeting.end), 'HH:mm')}
        </NextDetail>
        <NextDetail icon={UsersIcon}>{meeting.attendees.join(', ')}</NextDetail>
      </CardContent>
      <CardFooter className="gap-2">
        {meeting.link && (
          <Button onClick={() => window.open(meeting.link, '_blank')}>
            <VideoIcon />
            Join Meeting
          </Button>
        )}
        <Button
          variant="outline"
          onClick={onOpen}
        >
          <ArrowRightIcon />
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}

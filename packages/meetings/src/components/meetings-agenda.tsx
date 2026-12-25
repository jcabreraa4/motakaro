import { useState } from 'react';

import { format, isSameDay } from 'date-fns';
import { CalendarIcon, XIcon } from 'lucide-react';

import { MeetingsCalendar } from '@workspace/meetings/components/meetings-calendar';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { MeetingsNext } from '@workspace/meetings/components/meetings-next';
import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';

interface MeetingsAgendaProps<T extends MeetingData> {
  meetings: T[];
  onOpen: (meeting: T) => void;
  renderMenu: (meeting: T) => React.ReactNode;
}

export function MeetingsAgenda<T extends MeetingData>({ meetings, onOpen, renderMenu }: MeetingsAgendaProps<T>) {
  const [day, setDay] = useState<Date>();

  const { nextMeetings, pastMeetings } = sortMeetings(meetings);
  const [nextMeeting, ...laterMeetings] = nextMeetings;

  const dayMeetings = day && meetings.filter((meeting) => isSameDay(new Date(meeting.start), day)).sort((a, b) => a.start - b.start);
  const bookedDates = meetings.filter((meeting) => meeting.status !== 'cancelled' && meeting.status !== 'rejected').map((meeting) => new Date(meeting.start));

  return (
    // Adapts to the Section Width, the Chatbot Can Be Open
    <section className="@container min-h-0 flex-1">
      <div className="flex h-full gap-4">
        <aside className="hidden shrink-0 overflow-y-auto p-px @3xl:block">
          <MeetingsCalendar
            dates={bookedDates}
            selected={day}
            onSelect={setDay}
          />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-6 overflow-y-auto p-px">
          {day && dayMeetings ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <h1 className="truncate text-xl font-semibold">{format(day, 'EEEE, MMMM d')}</h1>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDay(undefined)}
                >
                  <XIcon />
                  Clear Day
                </Button>
              </div>
              {dayMeetings.length === 0 && (
                <EmptySection
                  icon={CalendarIcon}
                  title="No Meetings This Day"
                  description="Days with a dot have meetings."
                />
              )}
              <MeetingsGroup
                title="Meetings"
                meetings={dayMeetings}
                onOpen={onOpen}
                renderMenu={renderMenu}
              />
            </>
          ) : (
            <>
              {nextMeeting && (
                <MeetingsNext
                  meeting={nextMeeting}
                  onOpen={() => onOpen(nextMeeting)}
                />
              )}
              <MeetingsGroup
                title="Upcoming"
                meetings={laterMeetings}
                onOpen={onOpen}
                renderMenu={renderMenu}
              />
              <MeetingsGroup
                title="Past"
                meetings={pastMeetings}
                onOpen={onOpen}
                renderMenu={renderMenu}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

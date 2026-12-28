import { useState } from 'react';

import { format, isSameDay } from 'date-fns';
import { CalendarIcon, XIcon } from 'lucide-react';

import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { MeetingsNext } from '@workspace/meetings/components/meetings-next';
import type { MeetingsCalendar } from '@workspace/meetings/hooks/use-calendar';
import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { Button } from '@workspace/ui/components/button';
import { DatesCalendar } from '@workspace/ui/components/custom/dates-calendar';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { LoadMore, type LoadMoreProps } from '@workspace/ui/components/custom/load-more';

interface MeetingsAgendaProps<T extends MeetingData> {
  meetings: T[];
  pages: LoadMoreProps;
  calendar: MeetingsCalendar<T>;
  onOpen: (meeting: T) => void;
  renderMenu: (meeting: T) => React.ReactNode;
}

export function MeetingsAgenda<T extends MeetingData>({ meetings, pages, calendar, onOpen, renderMenu }: MeetingsAgendaProps<T>) {
  const [day, setDay] = useState<Date>();

  const { nextMeetings, pastMeetings } = sortMeetings(meetings);
  const [nextMeeting, ...laterMeetings] = nextMeetings;

  const dayMeetings = day && calendar.meetings.filter((meeting) => isSameDay(new Date(meeting.start), day)).sort((a, b) => a.start - b.start);
  const bookedDates = calendar.meetings.filter((meeting) => meeting.status !== 'cancelled' && meeting.status !== 'rejected').map((meeting) => new Date(meeting.start));

  function handleMonth(month: Date) {
    setDay(undefined); // Its Meetings Are Not Loaded in Other Months
    calendar.onMonthChange(month);
  }

  return (
    // Adapts to the Section Width, the Chatbot Can Be Open
    <section className="@container min-h-0 flex-1">
      <div className="flex h-full">
        <aside className="hidden w-92 shrink-0 overflow-y-auto border-r pr-6 @3xl:block">
          <DatesCalendar
            dates={bookedDates}
            month={calendar.month}
            onMonthChange={handleMonth}
            selected={day}
            onSelect={setDay}
            className="w-full"
          />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-8 overflow-y-auto p-px @3xl:pl-8">
          {day && dayMeetings ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <h2 className="truncate text-xl font-semibold">{format(day, 'EEEE, MMMM d')}</h2>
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
              <LoadMore {...pages} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

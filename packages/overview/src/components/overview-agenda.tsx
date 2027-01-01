import { useState } from 'react';

import { format, isSameDay, parseISO } from 'date-fns';
import { CalendarIcon, XIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import type { MonthCalendar } from '@workspace/layout/hooks/use-calendar';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { sortTasks } from '@workspace/tasks/utils/sort-tasks';
import type { TaskData } from '@workspace/tasks/utils/tasks-data';
import { Button } from '@workspace/ui/components/button';
import { DatesCalendar } from '@workspace/ui/components/custom/dates-calendar';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';

interface OverviewAgendaProps<M extends MeetingData, T extends TaskData, P> {
  name: string;
  meetings: M[]; // Only the Next Ones
  calendar: MonthCalendar<M>;
  tasks: T[]; // Only the Open Ones
  people: P[]; // Only the Quiet Ones
  renderMeetings: (meetings: M[]) => React.ReactNode;
  renderTasks: (tasks: T[]) => React.ReactNode;
  renderPeople: (people: P[]) => React.ReactNode;
}

export function OverviewAgenda<M extends MeetingData, T extends TaskData, P>({ name, meetings, calendar, tasks, people, renderMeetings, renderTasks, renderPeople }: OverviewAgendaProps<M, T, P>) {
  const [day, setDay] = useState<Date>();

  const openTasks = sortTasks(tasks);
  const { nextMeetings } = sortMeetings(meetings);

  const activeMeetings = calendar.records.filter((meeting) => meeting.status !== 'cancelled' && meeting.status !== 'rejected');
  const dates = [...activeMeetings.map((meeting) => new Date(meeting.start)), ...openTasks.flatMap((task) => (task.due ? parseISO(task.due) : []))];

  const shownMeetings = day ? activeMeetings.filter((meeting) => isSameDay(new Date(meeting.start), day)).sort((a, b) => a.start - b.start) : nextMeetings;
  const shownTasks = day ? openTasks.filter((task) => task.due && isSameDay(parseISO(task.due), day)) : openTasks;

  const shownPeople = day ? [] : people;

  function handleMonth(month: Date) {
    setDay(undefined); // Not Loaded Yet
    calendar.onMonthChange(month);
  }

  return (
    // Adapts to Section Width
    <InsetSection className="@container p-0 md:p-0">
      <div className="flex h-full flex-col @3xl:flex-row">
        <aside className="shrink-0 space-y-6 overflow-y-auto p-3 pb-0 md:p-4 md:pb-0 @3xl:w-96 @3xl:border-r @3xl:p-6">
          <div className="space-y-1">
            <h1 className="truncate text-xl font-semibold">Welcome Back, {name}</h1>
            <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE, MMMM d')}</p>
          </div>
          <DatesCalendar
            dates={dates}
            month={calendar.month}
            onMonthChange={handleMonth}
            selected={day}
            onSelect={setDay}
            className="hidden w-full @3xl:block"
          />
        </aside>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-8 overflow-y-auto p-3 md:p-4 @3xl:p-8">
          {day && (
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
          )}
          {shownMeetings.length === 0 && shownTasks.length === 0 && shownPeople.length === 0 && (
            <EmptySection
              icon={CalendarIcon}
              title={day ? 'Nothing This Day' : 'Nothing Upcoming'}
              description={day ? 'Days with a dot have meetings or tasks.' : 'There are currently no upcoming meetings or open tasks.'}
            />
          )}
          {renderMeetings(shownMeetings)}
          {renderTasks(shownTasks)}
          {renderPeople(shownPeople)}
        </div>
      </div>
    </InsetSection>
  );
}

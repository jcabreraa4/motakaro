'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { format, isSameDay, parseISO } from 'date-fns';
import { CalendarIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { TasksGroup } from '@workspace/tasks/components/tasks-group';
import { sortTasks } from '@workspace/tasks/utils/sort-tasks';
import { Button } from '@workspace/ui/components/button';
import { DatesCalendar } from '@workspace/ui/components/custom/dates-calendar';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { base, isInternal } = useLocation();
  const { organizations, organizationId } = useOrganizations();

  const [day, setDay] = useState<Date>();

  // Motakaro Shows All Meetings and the Tasks of the Admin
  const isReady = isLoaded && (isInternal || organizationId);
  const admins = useQuery(api.admins.list, isReady && !isInternal ? {} : 'skip');
  const meetings = useQuery(api.meetings.list, isReady ? { organizationId } : 'skip');
  const tasks = useQuery(api.tasks.list, isReady ? { organizationId, mine: isInternal } : 'skip');

  if (!meetings || !tasks) return <GenericLoader />;

  const { openTasks } = sortTasks(tasks);
  const { nextMeetings } = sortMeetings(meetings);

  const activeMeetings = meetings.filter((meeting) => meeting.status !== 'cancelled' && meeting.status !== 'rejected');
  const dates = [...activeMeetings.map((meeting) => new Date(meeting.start)), ...openTasks.flatMap((task) => (task.due ? parseISO(task.due) : []))];

  const shownTasks = day ? openTasks.filter((task) => task.due && isSameDay(parseISO(task.due), day)) : openTasks;
  const shownMeetings = day ? activeMeetings.filter((meeting) => isSameDay(new Date(meeting.start), day)).sort((a, b) => a.start - b.start) : nextMeetings;

  function getDescription(task: Task) {
    if (isInternal) return task.organizationId ? organizations?.find((organization) => organization._id === task.organizationId)?.name : 'Motakaro';
    const assignees = admins?.filter((admin) => task.adminIds.includes(admin._id));
    return assignees && (assignees.map((admin) => `${admin.name} ${admin.surname}`).join(', ') || 'No assignees');
  }

  return (
    // Adapts to the Section Width, the Chatbot Can Be Open
    <InsetSection className="@container p-0 md:p-0">
      <div className="flex h-full">
        <aside className="hidden w-96 shrink-0 overflow-y-auto border-r p-6 @3xl:block">
          <DatesCalendar
            dates={dates}
            selected={day}
            onSelect={setDay}
            className="w-full"
          />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-8 overflow-y-auto p-3 md:p-4 @3xl:p-8">
          {day && (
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
          )}
          {shownTasks.length === 0 && shownMeetings.length === 0 && (
            <EmptySection
              icon={CalendarIcon}
              title={day ? 'Nothing This Day' : 'Nothing Upcoming'}
              description={day ? 'Days with a dot have meetings or tasks.' : 'There are currently no upcoming meetings or open tasks.'}
            />
          )}
          <MeetingsGroup
            title="Meetings"
            meetings={shownMeetings}
            onOpen={(meeting) => push(`${base}/meetings/${meeting._id}` as Route)}
            renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
          />
          <TasksOpener tasks={openTasks}>
            {(onOpen) => (
              <TasksGroup
                title="Todolist"
                tasks={shownTasks}
                isStarred={(task) => task.starred}
                onOpen={onOpen}
                renderDescription={getDescription}
                renderMenu={(task) => (
                  <TasksMenu
                    task={task}
                    onUpdate={() => onOpen(task)}
                  />
                )}
              />
            )}
          </TasksOpener>
        </div>
      </div>
    </InsetSection>
  );
}

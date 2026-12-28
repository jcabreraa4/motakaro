'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { useCalendar } from '@workspace/meetings/hooks/use-calendar';
import { OverviewAgenda } from '@workspace/overview/components/overview-agenda';
import { TasksGroup } from '@workspace/tasks/components/tasks-group';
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

  // Motakaro Shows All Meetings and the Tasks of the Admin
  const isReady = isLoaded && (isInternal || organizationId);
  const admin = useQuery(api.admins.get, isLoaded ? {} : 'skip');
  const admins = useQuery(api.admins.list, isReady && !isInternal ? {} : 'skip');
  const meetings = useQuery(api.meetings.list, isReady ? { organizationId } : 'skip');
  const calendar = useCalendar(api.meetings.list, isReady ? { organizationId } : 'skip');
  const tasks = useQuery(api.tasks.list, isReady ? { organizationId, mine: isInternal } : 'skip');

  if (!admin || !meetings || !tasks) return <GenericLoader />;

  function getDescription(task: Task) {
    if (isInternal) return task.organizationId ? organizations?.find((organization) => organization._id === task.organizationId)?.name : 'Motakaro';
    const assignees = admins?.filter((admin) => task.adminIds.includes(admin._id));
    return assignees && (assignees.map((admin) => `${admin.name} ${admin.surname}`).join(', ') || 'No assignees');
  }

  return (
    <OverviewAgenda
      name={admin.name}
      meetings={meetings}
      calendar={calendar}
      tasks={tasks}
      renderMeetings={(shownMeetings) => (
        <MeetingsGroup
          title="Meetings"
          meetings={shownMeetings}
          onOpen={(meeting) => push(`${base}/meetings/${meeting._id}` as Route)}
          renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
        />
      )}
      renderTasks={(shownTasks) => (
        <TasksOpener tasks={tasks}>
          {(onOpen) => (
            <TasksGroup
              title="Todolist"
              tasks={shownTasks}
              isStarred={(task) => task.starred}
              showLate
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
      )}
    />
  );
}

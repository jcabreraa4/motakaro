'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { PeopleGroup } from '@workspace/crm/components/people-group';
import { useQuietPeople } from '@workspace/crm/hooks/use-quiet-people';
import { useCalendar } from '@workspace/layout/hooks/use-calendar';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { OverviewAgenda } from '@workspace/overview/components/overview-agenda';
import { TasksGroup } from '@workspace/tasks/components/tasks-group';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { TasksAssignees } from '@/components/tasks/tasks-assignees';
import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { base, isInternal } = useLocation();
  const { organizations, organizationId } = useOrganizations();

  // Motakaro Shows Everything
  const isReady = isLoaded && (isInternal || organizationId);
  const admin = useQuery(api.admins.get, isLoaded ? {} : 'skip');
  const meetings = useQuery(api.meetings.list, isReady ? { organizationId } : 'skip');
  const calendar = useCalendar(api.meetings.list, isReady ? { organizationId } : 'skip');
  const tasks = useQuery(api.tasks.list, isReady ? { organizationId, mine: isInternal } : 'skip');

  const people = useQuietPeople(isReady ? { organizationId } : 'skip');

  if (!admin || !meetings || !tasks || !people) return <GenericLoader />;

  function getOrganization(task: Task) {
    return task.organizationId ? organizations?.find((organization) => organization._id === task.organizationId)?.name : 'Motakaro';
  }

  return (
    <OverviewAgenda
      name={admin.name}
      meetings={meetings}
      calendar={calendar}
      tasks={tasks}
      people={people}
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
              hasLate
              onOpen={onOpen}
              renderDescription={(task) => (
                <>
                  {isInternal ? getOrganization(task) : <TasksAssignees task={task} />}
                  {task.person && ` · For ${task.person}`}
                </>
              )}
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
      renderPeople={(shownPeople) => (
        <PeopleGroup
          title="Follow Up"
          people={shownPeople}
        />
      )}
    />
  );
}

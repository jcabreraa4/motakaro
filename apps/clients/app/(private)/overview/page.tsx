'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { PeopleGroup } from '@workspace/crm/components/people-group';
import { useQuietPeople } from '@workspace/crm/hooks/use-quiet-people';
import { useCalendar } from '@workspace/layout/hooks/use-calendar';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { OverviewAgenda } from '@workspace/overview/components/overview-agenda';
import { TasksGroup } from '@workspace/tasks/components/tasks-group';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { TasksMenu } from '@/components/tasks/tasks-menu';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();

  const client = useQuery(api.clients.clientGet, isLoaded ? {} : 'skip');
  const meetings = useQuery(api.meetings.clientList, isLoaded ? {} : 'skip');
  const calendar = useCalendar(api.meetings.clientList, isLoaded ? {} : 'skip');
  const tasks = useQuery(api.tasks.clientList, isLoaded ? {} : 'skip');

  const people = useQuietPeople(isLoaded ? {} : 'skip');

  if (!client || !meetings || !tasks || !people) return <GenericLoader />;

  return (
    <OverviewAgenda
      name={client.name}
      meetings={meetings}
      calendar={calendar}
      tasks={tasks}
      people={people}
      renderMeetings={(shownMeetings) => (
        <MeetingsGroup
          title="Meetings"
          meetings={shownMeetings}
          onOpen={(meeting) => push(`/meetings/${meeting._id}`)}
          renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
        />
      )}
      renderTasks={(shownTasks) => (
        <TasksGroup
          title="Todolist"
          tasks={shownTasks}
          isStarred={(task) => task.clientStarred}
          renderMenu={(task) => <TasksMenu task={task} />}
        />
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

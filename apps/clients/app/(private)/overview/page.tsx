'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { useCalendar } from '@workspace/meetings/hooks/use-calendar';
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

  if (!client || !meetings || !tasks) return <GenericLoader />;

  return (
    <OverviewAgenda
      name={client.name}
      meetings={meetings}
      calendar={calendar}
      tasks={tasks}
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
    />
  );
}

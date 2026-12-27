import { useQuery } from 'convex/react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { TasksItem } from '@workspace/tasks/components/tasks-item';
import { TasksStatus } from '@workspace/tasks/components/tasks-status';

import { TasksMenu } from '@/components/tasks/tasks-menu';

export function TasksRecord({ id }: { id: string }) {
  const task = useQuery(api.tasks.clientGet, { id });

  return (
    <AgentsLoader record={task}>
      {(task) => (
        <TasksItem
          task={task}
          isStarred={task.clientStarred}
          actions={
            <>
              <TasksStatus status={task.status} />
              <TasksMenu task={task} />
            </>
          }
        />
      )}
    </AgentsLoader>
  );
}

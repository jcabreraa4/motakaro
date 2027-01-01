import { useQuery } from 'convex/react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { TasksItem } from '@workspace/tasks/components/tasks-item';
import { TasksStatus } from '@workspace/tasks/components/tasks-status';

import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';
import { useOrganizations } from '@/hooks/use-organizations';

export function TasksRecord({ id }: { id: string }) {
  const task = useQuery(api.tasks.get, { id });
  const { organizations } = useOrganizations();

  return (
    <AgentsLoader record={task}>
      {(task) => (
        <TasksOpener tasks={[task]}>
          {(onOpen) => (
            <TasksItem
              task={task}
              isStarred={task.starred}
              hasLate
              description={
                <>
                  {organizations?.find((organization) => organization._id === task.organizationId)?.name ?? 'Motakaro'}
                  {task.person && ` · For ${task.person}`}
                </>
              }
              actions={
                <>
                  <TasksStatus status={task.status} />
                  <TasksMenu
                    task={task}
                    onUpdate={() => onOpen(task)}
                  />
                </>
              }
              onOpen={() => onOpen(task)}
            />
          )}
        </TasksOpener>
      )}
    </AgentsLoader>
  );
}

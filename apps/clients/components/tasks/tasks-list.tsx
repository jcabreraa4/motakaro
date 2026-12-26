import type { ClientTask } from '@workspace/backend/schema';
import { TasksTable } from '@workspace/tasks/components/tasks-table';

import { TasksMenu } from '@/components/tasks/tasks-menu';

export function TasksList({ tasks }: { tasks: ClientTask[] }) {
  return (
    <TasksTable
      tasks={tasks}
      isStarred={(task) => task.clientStarred}
      renderMenu={(task) => <TasksMenu task={task} />}
    />
  );
}

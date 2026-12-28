import type { ClientTask } from '@workspace/backend/schema';
import { createTasksColumns } from '@workspace/tasks/components/tasks-columns';
import { sortTasks } from '@workspace/tasks/utils/sort-tasks';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { starredFirst } from '@workspace/ui/lib/starred-first';

import { TasksMenu } from '@/components/tasks/tasks-menu';

const isStarred = (task: ClientTask) => task.clientStarred;

const columns = createTasksColumns<ClientTask>({
  isStarred,
  renderMenu: (task) => <TasksMenu task={task} />
});

export function TasksTable({ tasks }: { tasks: ClientTask[] }) {
  const { openTasks, finishedTasks } = sortTasks(tasks);

  return (
    <DataTable
      columns={columns}
      records={starredFirst([...openTasks, ...finishedTasks], isStarred)}
    />
  );
}

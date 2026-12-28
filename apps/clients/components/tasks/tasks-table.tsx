import type { ClientTask } from '@workspace/backend/schema';
import { createTasksColumns } from '@workspace/tasks/components/tasks-columns';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';

import { TasksMenu } from '@/components/tasks/tasks-menu';

const columns = createTasksColumns<ClientTask>({
  isStarred: (task) => task.clientStarred,
  renderMenu: (task) => <TasksMenu task={task} />
});

export function TasksTable({ tasks, pages }: { tasks: ClientTask[]; pages: TablePages }) {
  return (
    <DataTable
      columns={columns}
      records={tasks}
      pages={pages}
    />
  );
}

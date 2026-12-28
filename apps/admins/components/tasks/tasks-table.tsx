import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Admin, Task } from '@workspace/backend/schema';
import { createTasksColumns } from '@workspace/tasks/components/tasks-columns';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';

import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';

interface TaskRow extends Task {
  assignees?: Admin[];
}

const columns = createTasksColumns<TaskRow>({
  isStarred: (task) => task.starred,
  showLate: true,
  getAssignees: (task) => task.assignees,
  renderMenu: (task, onOpen) => (
    <TasksMenu
      task={task}
      onUpdate={onOpen}
    />
  )
});

export function TasksTable({ tasks, pages }: { tasks: Task[]; pages: TablePages }) {
  const admins = useQuery(api.admins.list, {});

  const rows = tasks.map((task) => ({ ...task, assignees: admins?.filter((admin) => task.adminIds.includes(admin._id)) }));

  return (
    <TasksOpener tasks={tasks}>
      {(onOpen) => (
        <DataTable
          columns={columns}
          records={rows}
          pages={pages}
          onOpen={onOpen}
        />
      )}
    </TasksOpener>
  );
}

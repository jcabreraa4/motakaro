import { useMutation, useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Admin, Task } from '@workspace/backend/schema';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { SelectionStatus } from '@workspace/layout/components/selection-status';
import { createTasksColumns } from '@workspace/tasks/components/tasks-columns';
import { tasksStatuses } from '@workspace/tasks/utils/tasks-data';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';

import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';

interface TaskRow extends Task {
  assignees?: Admin[];
}

const columns = createTasksColumns<TaskRow>({
  isStarred: (task) => task.starred,
  hasLate: true,
  getAssignees: (task) => task.assignees,
  renderMenu: (task, onOpen) => (
    <TasksMenu
      task={task}
      onUpdate={onOpen}
    />
  )
});

export function TasksTable({ tasks, pages }: { tasks: Task[]; pages: TablePages }) {
  const updateTask = useMutation(api.tasks.update);
  const removeTask = useMutation(api.tasks.remove);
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
          renderSelection={(tasks) => (
            <>
              <SelectionStatus
                options={tasksStatuses}
                records={tasks}
                onUpdate={updateTask}
              />
              <SelectionRemove
                records={tasks}
                onRemove={removeTask}
              />
            </>
          )}
        />
      )}
    </TasksOpener>
  );
}

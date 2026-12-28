import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Admin, Task } from '@workspace/backend/schema';
import { createTasksColumns } from '@workspace/tasks/components/tasks-columns';
import { sortTasks } from '@workspace/tasks/utils/sort-tasks';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { starredFirst } from '@workspace/ui/lib/starred-first';

import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';

interface TaskRow extends Task {
  assignees?: Admin[];
}

const isStarred = (task: Task) => task.starred;

const columns = createTasksColumns<TaskRow>({
  isStarred,
  showLate: true,
  getAssignees: (task) => task.assignees,
  renderMenu: (task, onOpen) => (
    <TasksMenu
      task={task}
      onUpdate={onOpen}
    />
  )
});

export function TasksTable({ tasks }: { tasks: Task[] }) {
  const admins = useQuery(api.admins.list, {});

  const rows = tasks.map((task) => ({ ...task, assignees: admins?.filter((admin) => task.adminIds.includes(admin._id)) }));
  const { openTasks, finishedTasks } = sortTasks(rows);

  return (
    <TasksOpener tasks={tasks}>
      {(onOpen) => (
        <DataTable
          columns={columns}
          records={starredFirst([...openTasks, ...finishedTasks], isStarred)}
          onOpen={onOpen}
        />
      )}
    </TasksOpener>
  );
}

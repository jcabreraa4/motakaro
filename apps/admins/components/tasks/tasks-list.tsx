import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { TasksTable } from '@workspace/tasks/components/tasks-table';
import { AvatarStack } from '@workspace/ui/components/custom/avatar-stack';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip';

import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';

export function TasksList({ tasks }: { tasks: Task[] }) {
  const admins = useQuery(api.admins.list, {});

  function renderAssignees(task: Task) {
    if (!admins) return null; // Still Loading
    const assignees = admins.filter((admin) => task.adminIds.includes(admin._id));
    if (!assignees.length) return 'None';

    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="w-fit">
            <AvatarStack people={assignees} />
          </div>
        </TooltipTrigger>
        <TooltipContent>{assignees.map((admin) => `${admin.name} ${admin.surname}`).join(', ')}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <TasksOpener tasks={tasks}>
      {(onOpen) => (
        <TasksTable
          tasks={tasks}
          isStarred={(task) => task.starred}
          showLate
          onOpen={onOpen}
          renderAssignees={renderAssignees}
          renderMenu={(task) => (
            <TasksMenu
              task={task}
              onUpdate={() => onOpen(task)}
            />
          )}
        />
      )}
    </TasksOpener>
  );
}

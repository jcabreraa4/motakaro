import { useState } from 'react';

import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { TasksTable } from '@workspace/tasks/components/tasks-table';
import { AvatarStack } from '@workspace/ui/components/custom/avatar-stack';
import { Tooltip, TooltipContent, TooltipTrigger } from '@workspace/ui/components/tooltip';

import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksUpdate } from '@/components/tasks/tasks-update';

export function TasksList({ tasks }: { tasks: Task[] }) {
  const admins = useQuery(api.admins.list, {});

  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState({ id: '', opening: 0 });

  const task = tasks.find((task) => task._id === selected.id);

  function handleOpen(task: Task) {
    setSelected({ id: task._id, opening: selected.opening + 1 });
    setOpen(true);
  }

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
    <>
      <TasksTable
        tasks={tasks}
        isStarred={(task) => task.starred}
        onOpen={handleOpen}
        renderAssignees={renderAssignees}
        renderMenu={(task) => (
          <TasksMenu
            task={task}
            onUpdate={() => handleOpen(task)}
          />
        )}
      />
      {task && (
        <TasksUpdate
          key={selected.opening} // Starts Again Without Unsaved Changes
          task={task}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </>
  );
}

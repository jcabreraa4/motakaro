import { useState } from 'react';

import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { TasksTable } from '@workspace/tasks/components/tasks-table';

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

  function getAssignee(task: Task) {
    const admin = admins?.find((admin) => admin._id === task.adminId);
    if (task.adminId && !admins) return null; // Still Loading
    return admin ? `${admin.name} ${admin.surname}` : 'None';
  }

  return (
    <>
      <TasksTable
        tasks={tasks}
        isStarred={(task) => task.starred}
        onOpen={handleOpen}
        renderAssignee={getAssignee}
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

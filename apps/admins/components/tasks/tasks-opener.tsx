import { useState } from 'react';

import type { Task } from '@workspace/backend/schema';

import { TasksUpdate } from '@/components/tasks/tasks-update';

interface TasksOpenerProps {
  tasks: Task[];
  children: (onOpen: (task: Task) => void) => React.ReactNode;
}

// Opens the Update Sheet From a List of Tasks
export function TasksOpener({ tasks, children }: TasksOpenerProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState({ id: '', opening: 0 });

  const task = tasks.find((task) => task._id === selected.id);

  function handleOpen(task: Task) {
    setSelected({ id: task._id, opening: selected.opening + 1 });
    setOpen(true);
  }

  return (
    <>
      {children(handleOpen)}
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

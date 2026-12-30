import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { ClientsFields } from '@/components/clients/clients-fields';
import { TasksFields } from '@/components/tasks/tasks-fields';

interface TasksUpdateProps {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// From Row or Menu
export function TasksUpdate({ task, open, onOpenChange }: TasksUpdateProps) {
  const updateTask = useMutation(api.tasks.update);

  const original = { name: task.name, note: task.note, starred: task.starred, status: task.status, due: task.due ?? '', adminIds: task.adminIds, clientVisible: task.clientVisible, clientStarred: task.clientStarred };

  return (
    <RecordSheet
      noun="Task"
      action="update"
      original={original}
      onSave={(info) => updateTask({ id: task._id, ...info, due: info.due || null })}
      open={open}
      onOpenChange={onOpenChange}
      clientFields={
        !!task.organizationId &&
        ((info, setInfo) => (
          <ClientsFields
            info={info}
            setInfo={setInfo}
            original={original}
          />
        ))
      }
    >
      {(info, setInfo) => (
        <TasksFields
          info={info}
          setInfo={setInfo}
          original={original}
        />
      )}
    </RecordSheet>
  );
}

import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { TasksFields, emptyTask } from '@/components/tasks/tasks-fields';

interface TasksCreateProps {
  organizationId?: Id<'organizations'>;
  children: React.ReactNode;
}

export function TasksCreate({ organizationId, children }: TasksCreateProps) {
  const createTask = useMutation(api.tasks.create);

  return (
    <RecordSheet
      noun="Task"
      action="create"
      original={emptyTask}
      onSave={(info) => createTask({ ...info, due: info.due || undefined, organizationId })}
      trigger={children}
    >
      {(info, setInfo) => (
        <TasksFields
          info={info}
          setInfo={setInfo}
          hasClients={!!organizationId}
        />
      )}
    </RecordSheet>
  );
}

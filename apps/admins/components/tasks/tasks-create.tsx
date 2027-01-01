import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

import { ClientsFields } from '@/components/clients/clients-fields';
import { TasksFields, emptyTask } from '@/components/tasks/tasks-fields';

interface TasksCreateProps {
  personId?: Id<'people'>; // From Its Page
  organizationId?: Id<'organizations'>;
  children: React.ReactNode;
}

export function TasksCreate({ personId, organizationId, children }: TasksCreateProps) {
  const createTask = useMutation(api.tasks.create);

  return (
    <RecordSheet
      noun="Task"
      action="create"
      original={emptyTask}
      onSave={(info) => createTask({ ...info, due: info.due || undefined, personId, organizationId })}
      trigger={children}
      clientFields={
        !!organizationId &&
        ((info, setInfo) => (
          <ClientsFields
            info={info}
            setInfo={setInfo}
          />
        ))
      }
    >
      {(info, setInfo) => (
        <TasksFields
          info={info}
          setInfo={setInfo}
        />
      )}
    </RecordSheet>
  );
}

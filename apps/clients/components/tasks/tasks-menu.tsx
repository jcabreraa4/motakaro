import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { ClientTask } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';

export function TasksMenu({ task }: { task: ClientTask }) {
  const updateTask = useMutation(api.tasks.clientUpdate);

  return (
    <ActionsMenu>
      <ActionsStar
        noun="Task"
        isStarred={task.clientStarred}
        onUpdate={(clientStarred) => updateTask({ id: task._id, clientStarred })}
      />
    </ActionsMenu>
  );
}

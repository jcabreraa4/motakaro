import { useMutation } from 'convex/react';
import { CircleCheckIcon, CircleDashedIcon, PenIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

import { TasksRemove } from '@/components/tasks/tasks-remove';

interface TasksMenuProps {
  task: Task;
  onUpdate: () => void;
}

export function TasksMenu({ task, onUpdate }: TasksMenuProps) {
  const updateTask = useMutation(api.tasks.update);

  const isFinished = task.status === 'finished';

  function handleStatus() {
    updateTask({ id: task._id, status: isFinished ? 'pending' : 'finished' })
      .then(() => toast.success(isFinished ? 'Task reopened successfully.' : 'Task finished successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <ActionsItem
        icon={isFinished ? CircleDashedIcon : CircleCheckIcon}
        label={isFinished ? 'Mark as Pending' : 'Mark as Finished'}
        onClick={handleStatus}
      />
      <ActionsItem
        icon={PenIcon}
        label="Update Task"
        onClick={onUpdate}
      />
      <ActionsStar
        noun="Task"
        isStarred={task.starred}
        onUpdate={(starred) => updateTask({ id: task._id, starred })}
      />
      <DropdownMenuSeparator />
      <TasksRemove id={task._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Task"
          isKeptOpen
        />
      </TasksRemove>
    </ActionsMenu>
  );
}

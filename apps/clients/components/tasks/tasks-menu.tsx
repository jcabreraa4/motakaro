import { useMutation } from 'convex/react';
import { StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { ClientTask } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

export function TasksMenu({ task }: { task: ClientTask }) {
  const updateTask = useMutation(api.tasks.clientUpdate);

  function handleUpdate() {
    updateTask({ id: task._id, clientStarred: !task.clientStarred })
      .then(() => toast.success(task.clientStarred ? 'Task unstarred successfully.' : 'Task starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {task.clientStarred ? <StarOffIcon /> : <StarIcon />}
        {task.clientStarred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
    </ActionsMenu>
  );
}

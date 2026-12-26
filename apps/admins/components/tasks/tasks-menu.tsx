import { useMutation } from 'convex/react';
import { CircleCheckIcon, CircleDashedIcon, MoreHorizontalIcon, PenIcon, StarIcon, StarOffIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';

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

  function handleStarred() {
    updateTask({ id: task._id, starred: !task.starred })
      .then(() => toast.success(task.starred ? 'Task unstarred successfully.' : 'Task starred successfully.'))
      .catch(showError);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 cursor-pointer"
        >
          <MoreHorizontalIcon />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-fit"
      >
        <DropdownMenuItem
          onClick={handleStatus}
          className="cursor-pointer"
        >
          {isFinished ? <CircleDashedIcon /> : <CircleCheckIcon />}
          {isFinished ? 'Mark as Pending' : 'Mark as Finished'}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onUpdate}
          className="cursor-pointer"
        >
          <PenIcon />
          Update Task
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => {
            e.preventDefault();
            handleStarred();
          }}
        >
          {task.starred ? <StarOffIcon /> : <StarIcon />}
          {task.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <TasksRemove id={task._id}>
          <DropdownMenuItem
            className="cursor-pointer"
            onSelect={(e) => e.preventDefault()}
          >
            <TrashIcon />
            Delete Task
          </DropdownMenuItem>
        </TasksRemove>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

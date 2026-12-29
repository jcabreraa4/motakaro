import { format, parseISO } from 'date-fns';
import { ListTodoIcon, StarIcon } from 'lucide-react';

import type { TaskData } from '@workspace/tasks/utils/tasks-data';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { ItemMedia } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface TasksDateProps {
  task: TaskData;
  isStarred: boolean;
  isRed?: boolean;
}

export function TasksDate({ task, isStarred, isRed }: TasksDateProps) {
  const due = task.due && parseISO(task.due);

  return (
    <ItemMedia className={cn('relative size-12 flex-col gap-0 rounded-md bg-muted select-none', isRed && 'text-destructive')}>
      {due ? (
        <>
          <span className={cn('text-xs uppercase', !isRed && 'text-muted-foreground')}>{format(due, 'MMM')}</span>
          <span className="text-base leading-tight font-semibold">{format(due, 'd')}</span>
        </>
      ) : (
        <ListTodoIcon className="size-5 text-muted-foreground" />
      )}
      {isStarred && (
        <CornerIcon
          icon={StarIcon}
          label="Starred"
        />
      )}
    </ItemMedia>
  );
}

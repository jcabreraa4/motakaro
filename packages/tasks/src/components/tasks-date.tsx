import { format, parseISO } from 'date-fns';
import { ListTodoIcon, StarIcon } from 'lucide-react';

import { isLate } from '@workspace/tasks/utils/is-late';
import type { TaskData } from '@workspace/tasks/utils/task-data';
import { ItemMedia } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface TasksDateProps {
  task: TaskData;
  isStarred: boolean;
}

export function TasksDate({ task, isStarred }: TasksDateProps) {
  const due = task.due && parseISO(task.due);

  return (
    <ItemMedia className={cn('relative size-12 flex-col gap-0 rounded-md bg-muted select-none', isLate(task) && 'text-destructive')}>
      {due ? (
        <>
          <span className={cn('text-xs uppercase', !isLate(task) && 'text-muted-foreground')}>{format(due, 'MMM')}</span>
          <span className="text-base leading-tight font-semibold">{format(due, 'd')}</span>
        </>
      ) : (
        <ListTodoIcon className="size-5 text-muted-foreground" />
      )}
      {isStarred && <StarIcon className="absolute -right-1.5 -bottom-1.5 size-4.5 fill-yellow-500 text-background" />}
    </ItemMedia>
  );
}

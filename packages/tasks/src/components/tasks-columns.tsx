import { format, parseISO } from 'date-fns';
import { ListTodoIcon } from 'lucide-react';

import { TasksStatus } from '@workspace/tasks/components/tasks-status';
import { isLate } from '@workspace/tasks/utils/is-late';
import type { TaskData } from '@workspace/tasks/utils/tasks-data';
import { AvatarStack } from '@workspace/ui/components/custom/avatar-stack';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { createColumns } from '@workspace/ui/lib/table-columns';
import { cn } from '@workspace/ui/lib/utils';

interface Assignee {
  _id: string;
  name: string;
  surname: string;
  avatar: string;
}

const toFullName = ({ name, surname }: Assignee) => `${name} ${surname}`;

interface TasksColumnsOptions<T> {
  isStarred: (task: T) => boolean;
  hasLate?: boolean; // Only in Admins
  getAssignees?: (task: T) => Assignee[] | undefined; // Only in Admins
  renderMenu: (task: T, onOpen: () => void) => React.ReactNode;
}

export function createTasksColumns<T extends TaskData>({ isStarred, hasLate, getAssignees, renderMenu }: TasksColumnsOptions<T>) {
  return createColumns<T>(({ accessor, name, actions }) => [
    name({
      isStarred,
      getName: (task) => task.name || 'Untitled Task',
      renderIcon: () => <ListTodoIcon />
    }),
    ...(getAssignees
      ? [
          accessor((task) => getAssignees(task)?.map(toFullName).join(', ') || undefined, {
            id: 'assignees',
            header: 'Assignees',
            meta: { className: 'hidden @3xl:table-cell' },
            cell: ({ row, getValue }) => {
              const assignees = getAssignees(row.original);
              if (!assignees) return null; // Still Loading
              if (!assignees.length) return <span className="text-muted-foreground">None</span>;

              return (
                <TextTooltip text={getValue()!}>
                  <div className="w-fit">
                    <AvatarStack people={assignees} />
                  </div>
                </TextTooltip>
              );
            }
          })
        ]
      : []),
    accessor((task) => task.status, {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => <TasksStatus status={row.original.status} />
    }),
    accessor((task) => task.due, {
      id: 'due',
      header: 'Due',
      meta: { className: 'hidden @2xl:table-cell' },
      cell: ({ row: { original: task } }) => <span className={cn('text-muted-foreground', hasLate && isLate(task) && 'text-destructive')}>{task.due ? format(parseISO(task.due), 'MMM dd, yyyy') : 'None'}</span>
    }),
    actions(renderMenu)
  ]);
}

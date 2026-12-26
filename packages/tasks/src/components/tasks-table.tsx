import { format, parseISO } from 'date-fns';
import { ListTodoIcon, StarIcon } from 'lucide-react';

import { TasksStatus } from '@workspace/tasks/components/tasks-status';
import { isLate } from '@workspace/tasks/utils/is-late';
import { sortTasks } from '@workspace/tasks/utils/sort-tasks';
import type { TaskData } from '@workspace/tasks/utils/task-data';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';
import { cn } from '@workspace/ui/lib/utils';

interface TasksTableProps<T extends TaskData> {
  tasks: T[];
  isStarred: (task: T) => boolean;
  showLate?: boolean; // Only in Admins
  onOpen?: (task: T) => void;
  renderAssignees?: (task: T) => React.ReactNode; // Only in Admins
  renderMenu: (task: T) => React.ReactNode;
}

function TasksRow<T extends TaskData>({ task, isStarred, showLate, onOpen, renderAssignees, renderMenu }: Omit<TasksTableProps<T>, 'tasks'> & { task: T }) {
  const due = task.due && parseISO(task.due);

  const handleOpen = onOpen && (() => onOpen(task));

  return (
    <TableRow className={cn('h-14', onOpen && 'cursor-pointer')}>
      <TableCell
        onClick={handleOpen}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <ListTodoIcon />
          {isStarred(task) && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
        </div>
      </TableCell>
      <TableCell
        onClick={handleOpen}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{task.name || 'Untitled Task'}</div>
      </TableCell>
      {renderAssignees && (
        <TableCell
          onClick={handleOpen}
          className="hidden text-muted-foreground lg:table-cell"
        >
          {renderAssignees(task)}
        </TableCell>
      )}
      <TableCell onClick={handleOpen}>
        <TasksStatus status={task.status} />
      </TableCell>
      <TableCell
        onClick={handleOpen}
        className={cn('hidden text-muted-foreground md:table-cell', showLate && isLate(task) && 'text-destructive')}
      >
        {due ? format(due, 'MMM dd, yyyy') : 'None'}
      </TableCell>
      <TableCell className="text-right">{renderMenu(task)}</TableCell>
    </TableRow>
  );
}

export function TasksTable<T extends TaskData>({ tasks, ...props }: TasksTableProps<T>) {
  const { openTasks, finishedTasks } = sortTasks(tasks);
  const sortedTasks = [...openTasks, ...finishedTasks];

  const starredTasks = sortedTasks.filter(props.isStarred);
  const nonStarredTasks = sortedTasks.filter((task) => !props.isStarred(task));

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            {props.renderAssignees && <TableHead className="hidden lg:table-cell">Assignees</TableHead>}
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Due</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...starredTasks, ...nonStarredTasks].map((task) => (
            <TasksRow
              key={task._id}
              task={task}
              {...props}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

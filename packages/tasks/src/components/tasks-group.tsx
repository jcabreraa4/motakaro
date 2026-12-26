import { TasksDate } from '@workspace/tasks/components/tasks-date';
import { TasksStatus } from '@workspace/tasks/components/tasks-status';
import { isLate } from '@workspace/tasks/utils/is-late';
import type { TaskData } from '@workspace/tasks/utils/task-data';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface TasksGroupProps<T extends TaskData> {
  title: string;
  tasks: T[];
  isStarred: (task: T) => boolean;
  showLate?: boolean; // Only in Admins
  onOpen?: (task: T) => void; // Only in Admins
  renderDescription?: (task: T) => React.ReactNode;
  renderMenu: (task: T) => React.ReactNode;
}

export function TasksGroup<T extends TaskData>({ title, tasks, isStarred, showLate, onOpen, renderDescription, renderMenu }: TasksGroupProps<T>) {
  if (tasks.length === 0) return null;

  const Content = onOpen ? 'button' : 'div';

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground select-none">{title}</h2>
      <ItemGroup className="gap-2">
        {tasks.map((task) => (
          <Item
            key={task._id}
            role="listitem"
            variant="outline"
            size="sm"
            className="flex-nowrap hover:bg-muted/50"
          >
            <Content
              {...(onOpen && { type: 'button', onClick: () => onOpen(task) })}
              className={cn('flex min-w-0 flex-1 items-center gap-3.5 text-left', onOpen && 'cursor-pointer')}
            >
              <TasksDate
                task={task}
                isStarred={isStarred(task)}
                isRed={showLate && isLate(task)}
              />
              <ItemContent className="min-w-0">
                <ItemTitle>{task.name || 'Untitled Task'}</ItemTitle>
                {renderDescription && <ItemDescription className="line-clamp-1">{renderDescription(task)}</ItemDescription>}
              </ItemContent>
            </Content>
            <ItemActions>
              <div className="hidden sm:block">
                <TasksStatus status={task.status} />
              </div>
              {renderMenu(task)}
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </section>
  );
}

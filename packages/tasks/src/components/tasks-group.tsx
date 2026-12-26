import { TasksDate } from '@workspace/tasks/components/tasks-date';
import { TasksStatus } from '@workspace/tasks/components/tasks-status';
import type { TaskData } from '@workspace/tasks/utils/task-data';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@workspace/ui/components/item';

interface TasksGroupProps<T extends TaskData> {
  title: string;
  tasks: T[];
  isStarred: (task: T) => boolean;
  onOpen: (task: T) => void;
  renderDescription: (task: T) => React.ReactNode;
  renderMenu: (task: T) => React.ReactNode;
}

export function TasksGroup<T extends TaskData>({ title, tasks, isStarred, onOpen, renderDescription, renderMenu }: TasksGroupProps<T>) {
  if (tasks.length === 0) return null;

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
            <button
              type="button"
              onClick={() => onOpen(task)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
            >
              <TasksDate
                task={task}
                isStarred={isStarred(task)}
              />
              <ItemContent className="min-w-0">
                <ItemTitle>{task.name || 'Untitled Task'}</ItemTitle>
                <ItemDescription className="line-clamp-1">{renderDescription(task)}</ItemDescription>
              </ItemContent>
            </button>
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

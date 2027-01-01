import { TasksItem } from '@workspace/tasks/components/tasks-item';
import { TasksStatus } from '@workspace/tasks/components/tasks-status';
import type { TaskData } from '@workspace/tasks/utils/tasks-data';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup } from '@workspace/ui/components/item';

interface TasksGroupProps<T extends TaskData> {
  title: string;
  action?: React.ReactNode;
  tasks: T[];
  isStarred: (task: T) => boolean;
  hasLate?: boolean; // Only in Admins
  onOpen?: (task: T) => void; // Only in Admins
  renderDescription?: (task: T) => React.ReactNode;
  renderMenu: (task: T) => React.ReactNode;
}

export function TasksGroup<T extends TaskData>({ title, action, tasks, isStarred, hasLate, onOpen, renderDescription, renderMenu }: TasksGroupProps<T>) {
  if (tasks.length === 0) return null;

  return (
    <TitledSection
      title={title}
      action={action}
    >
      <ItemGroup>
        {tasks.map((task) => (
          <TasksItem
            key={task._id}
            task={task}
            isStarred={isStarred(task)}
            hasLate={hasLate}
            description={renderDescription?.(task)}
            actions={
              <>
                <div className="hidden sm:block">
                  <TasksStatus status={task.status} />
                </div>
                {renderMenu(task)}
              </>
            }
            onOpen={onOpen && (() => onOpen(task))}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

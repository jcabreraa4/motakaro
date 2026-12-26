import { TasksDate } from '@workspace/tasks/components/tasks-date';
import { TasksStatus } from '@workspace/tasks/components/tasks-status';
import { isLate } from '@workspace/tasks/utils/is-late';
import type { TaskData } from '@workspace/tasks/utils/task-data';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup } from '@workspace/ui/components/item';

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

  return (
    <TitledSection title={title}>
      <ItemGroup>
        {tasks.map((task) => (
          <ListItem
            key={task._id}
            media={
              <TasksDate
                task={task}
                isStarred={isStarred(task)}
                isRed={showLate && isLate(task)}
              />
            }
            title={task.name || 'Untitled Task'}
            description={renderDescription?.(task)}
            actions={
              <>
                <div className="hidden sm:block">
                  <TasksStatus status={task.status} />
                </div>
                {renderMenu(task)}
              </>
            }
            trigger={
              onOpen && (
                <button
                  type="button"
                  onClick={() => onOpen(task)}
                />
              )
            }
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

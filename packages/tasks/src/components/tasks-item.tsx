import { TasksDate } from '@workspace/tasks/components/tasks-date';
import { isLate } from '@workspace/tasks/utils/is-late';
import type { TaskData } from '@workspace/tasks/utils/tasks-data';
import { ListItem } from '@workspace/ui/components/custom/list-item';

interface TasksItemProps {
  task: TaskData;
  isStarred: boolean;
  showLate?: boolean; // Only in Admins
  description?: React.ReactNode;
  actions: React.ReactNode;
  onOpen?: () => void; // Only in Admins
}

export function TasksItem({ task, isStarred, showLate, description, actions, onOpen }: TasksItemProps) {
  return (
    <ListItem
      media={
        <TasksDate
          task={task}
          isStarred={isStarred}
          isRed={showLate && isLate(task)}
        />
      }
      title={task.name || 'Untitled Task'}
      description={description}
      actions={actions}
      trigger={
        onOpen && (
          <button
            type="button"
            onClick={onOpen}
          />
        )
      }
    />
  );
}

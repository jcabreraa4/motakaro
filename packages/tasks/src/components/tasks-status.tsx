import type { TaskData } from '@workspace/tasks/utils/tasks-data';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';

const variants = {
  pending: 'outline',
  ongoing: 'motakaro',
  finished: 'default'
} as const;

export function TasksStatus({ status }: { status: TaskData['status'] }) {
  return (
    <StatusBadge
      status={status}
      variant={variants[status]}
    />
  );
}

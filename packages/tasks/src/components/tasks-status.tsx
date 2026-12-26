import type { TaskData } from '@workspace/tasks/utils/task-data';
import { Badge } from '@workspace/ui/components/badge';

const variants = {
  pending: 'secondary',
  ongoing: 'default',
  finished: 'outline'
} as const;

export function TasksStatus({ status }: { status: TaskData['status'] }) {
  return (
    <Badge
      variant={variants[status]}
      className="capitalize"
    >
      {status}
    </Badge>
  );
}

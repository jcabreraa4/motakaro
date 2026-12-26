import { isBefore, parseISO, startOfToday } from 'date-fns';

import type { TaskData } from '@workspace/tasks/utils/task-data';

export function isLate(task: Pick<TaskData, 'due' | 'status'>) {
  return !!task.due && task.status !== 'finished' && isBefore(parseISO(task.due), startOfToday());
}

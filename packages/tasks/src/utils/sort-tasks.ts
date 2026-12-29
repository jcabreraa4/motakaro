import type { TaskData } from '@workspace/tasks/utils/tasks-data';

// Closest Ones First
export function sortTasks<T extends TaskData>(tasks: T[]) {
  return [...tasks].sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9')); // Without Date Last
}

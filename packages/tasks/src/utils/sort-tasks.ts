import type { TaskData } from '@workspace/tasks/utils/task-data';

// Open Tasks From the Closest Date
export function sortTasks<T extends TaskData>(tasks: T[]) {
  return [...tasks].sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9')); // Without Date Go Last
}

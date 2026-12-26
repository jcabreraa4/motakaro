import type { TaskData } from '@workspace/tasks/utils/task-data';

// Open Tasks From the Closest Date, Finished Tasks From the Most Recent One
export function sortTasks<T extends TaskData>(tasks: T[]) {
  return {
    openTasks: tasks.filter((task) => task.status !== 'finished').sort((a, b) => (a.due ?? '9').localeCompare(b.due ?? '9')), // Without Date Go Last
    finishedTasks: tasks.filter((task) => task.status === 'finished').sort((a, b) => b.updated - a.updated)
  };
}

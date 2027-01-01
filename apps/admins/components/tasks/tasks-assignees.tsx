import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Task } from '@workspace/backend/schema';

export function TasksAssignees({ task }: { task: Task }) {
  const admins = useQuery(api.admins.list, {});

  const assignees = admins?.filter((admin) => task.adminIds.includes(admin._id));
  return assignees && (assignees.map((admin) => `${admin.name} ${admin.surname}`).join(', ') || 'No assignees');
}

import type { Option } from '@workspace/ui/lib/find-option';

// Shared by Admins and Clients
export interface TaskData {
  _id: string;
  name: string;
  status: 'pending' | 'ongoing' | 'finished';
  updated: number;
  due?: string;
}

export const taskStatuses: Option<TaskData['status']>[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'finished', label: 'Finished' }
];

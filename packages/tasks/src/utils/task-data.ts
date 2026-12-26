// Shared by Admins and Clients
export interface TaskData {
  _id: string;
  name: string;
  status: 'pending' | 'ongoing' | 'finished';
  updated: number;
  due?: string;
}

export const taskStatuses = [
  { value: 'pending', label: 'Pending' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'finished', label: 'Finished' }
];

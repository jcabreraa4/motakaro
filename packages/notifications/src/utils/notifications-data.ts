import type { Option } from '@workspace/ui/lib/find-option';

// Shared by Admins and Clients
export interface NotificationData {
  _id: string;
  _creationTime: number;
  name: string;
  content: string;
  read: boolean;
  starred: boolean; // Important Ones
  link?: string;
}

export const notificationsKinds: Option<'unread' | 'important'>[] = [
  { value: 'unread', label: 'Unread' },
  { value: 'important', label: 'Important' }
];

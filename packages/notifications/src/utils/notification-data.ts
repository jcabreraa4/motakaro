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

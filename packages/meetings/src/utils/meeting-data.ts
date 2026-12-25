// Shared by Admins and Clients
export interface MeetingData {
  _id: string;
  name: string;
  start: number;
  end: number;
  status: 'scheduled' | 'ongoing' | 'finished' | 'cancelled' | 'rejected';
  attendees: string[];
  link?: string;
  starred?: boolean; // Only in Admins
}

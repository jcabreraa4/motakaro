// Shared by Admins and Clients
export interface MeetingData {
  _id: string;
  name: string;
  start: number;
  end: number;
  status: 'scheduled' | 'ongoing' | 'finished' | 'cancelled' | 'rejected';
  organizer: string;
  attendees: string[];
  link?: string;
  message?: string;
  website?: string;
  cancellation?: string;
  rejection?: string;
  rescheduling?: string;
  starred?: boolean; // Only in Admins
}

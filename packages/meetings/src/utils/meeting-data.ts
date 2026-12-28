import type { Option } from '@workspace/ui/lib/find-option';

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
  transcript?: string;
  recordings?: string[]; // Only in the Page of the Meeting
  starred?: boolean; // Only in Admins
}

export const meetingStatuses: Option<MeetingData['status']>[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'finished', label: 'Finished' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected' }
];

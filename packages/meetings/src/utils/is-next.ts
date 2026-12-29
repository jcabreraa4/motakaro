import type { MeetingData } from '@workspace/meetings/utils/meetings-data';

export function isNext(meeting: Pick<MeetingData, 'status'>) {
  return meeting.status === 'scheduled' || meeting.status === 'ongoing';
}

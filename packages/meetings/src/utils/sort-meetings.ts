import { isNext } from '@workspace/meetings/utils/is-next';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';

// Closest Meetings First
export function sortMeetings<T extends MeetingData>(meetings: T[]) {
  return {
    nextMeetings: meetings.filter(isNext).sort((a, b) => a.start - b.start),
    pastMeetings: meetings.filter((meeting) => !isNext(meeting)).sort((a, b) => b.start - a.start)
  };
}

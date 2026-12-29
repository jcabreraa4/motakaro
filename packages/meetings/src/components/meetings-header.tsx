import { MeetingsDate } from '@workspace/meetings/components/meetings-date';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';

export function MeetingsHeader({ meeting }: { meeting: MeetingData }) {
  return (
    <div className="flex items-center gap-4">
      <MeetingsDate meeting={meeting} />
      <h1 className="min-w-0 text-xl font-semibold wrap-break-word">{meeting.name || 'Untitled Meeting'}</h1>
    </div>
  );
}

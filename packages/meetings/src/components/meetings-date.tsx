import { format } from 'date-fns';
import { StarIcon } from 'lucide-react';

import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { ItemMedia } from '@workspace/ui/components/item';

export function MeetingsDate({ meeting }: { meeting: MeetingData }) {
  return (
    <ItemMedia className="relative size-12 flex-col gap-0 rounded-md bg-muted select-none">
      <span className="text-xs text-muted-foreground uppercase">{format(new Date(meeting.start), 'MMM')}</span>
      <span className="text-base leading-tight font-semibold">{format(new Date(meeting.start), 'd')}</span>
      {meeting.starred && <StarIcon className="absolute -right-1.5 -bottom-1.5 size-4.5 fill-yellow-500 text-background" />}
    </ItemMedia>
  );
}

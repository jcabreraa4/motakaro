import { format } from 'date-fns';
import { StarIcon } from 'lucide-react';

import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { ItemMedia } from '@workspace/ui/components/item';

export function MeetingsDate({ meeting }: { meeting: MeetingData }) {
  return (
    <ItemMedia className="relative size-12 flex-col gap-0 rounded-md bg-muted select-none">
      <span className="text-xs text-muted-foreground uppercase">{format(new Date(meeting.start), 'MMM')}</span>
      <span className="text-base leading-tight font-semibold">{format(new Date(meeting.start), 'd')}</span>
      {meeting.starred && (
        <CornerIcon
          icon={StarIcon}
          label="Starred"
        />
      )}
    </ItemMedia>
  );
}

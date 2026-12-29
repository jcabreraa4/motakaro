import { format } from 'date-fns';

import { MeetingsDate } from '@workspace/meetings/components/meetings-date';
import { isNext } from '@workspace/meetings/utils/is-next';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { cn } from '@workspace/ui/lib/utils';

interface MeetingsItemProps {
  meeting: MeetingData;
  actions: React.ReactNode;
  onOpen: () => void;
}

export function MeetingsItem({ meeting, actions, onOpen }: MeetingsItemProps) {
  return (
    <ListItem
      media={<MeetingsDate meeting={meeting} />}
      title={meeting.name || 'Untitled Meeting'}
      description={
        <>
          {format(new Date(meeting.start), 'EEE, HH:mm')} - {format(new Date(meeting.end), 'HH:mm')}
          <span className="hidden @lg:inline"> · {meeting.attendees.join(', ')}</span>
        </>
      }
      actions={actions}
      trigger={
        <button
          type="button"
          onClick={onOpen}
        />
      }
      className={cn('@container', !isNext(meeting) && 'opacity-70')}
    />
  );
}

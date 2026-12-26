import { format } from 'date-fns';

import { MeetingsDate } from '@workspace/meetings/components/meetings-date';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { isNext } from '@workspace/meetings/utils/is-next';
import type { MeetingData } from '@workspace/meetings/utils/meeting-data';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup } from '@workspace/ui/components/item';

interface MeetingsGroupProps<T extends MeetingData> {
  title: string;
  meetings: T[];
  onOpen: (meeting: T) => void;
  renderMenu: (meeting: T) => React.ReactNode;
}

export function MeetingsGroup<T extends MeetingData>({ title, meetings, onOpen, renderMenu }: MeetingsGroupProps<T>) {
  if (meetings.length === 0) return null;

  return (
    <TitledSection title={title}>
      <ItemGroup>
        {meetings.map((meeting) => (
          <ListItem
            key={meeting._id}
            media={<MeetingsDate meeting={meeting} />}
            title={meeting.name || 'Untitled Meeting'}
            description={
              <>
                {format(new Date(meeting.start), 'EEE, HH:mm')} - {format(new Date(meeting.end), 'HH:mm')}
                <span className="hidden sm:inline"> · {meeting.attendees.join(', ')}</span>
              </>
            }
            actions={
              <>
                <div className="hidden sm:block">
                  <MeetingsStatus status={meeting.status} />
                </div>
                {renderMenu(meeting)}
              </>
            }
            trigger={
              <button
                type="button"
                onClick={() => onOpen(meeting)}
              />
            }
            className={isNext(meeting) ? undefined : 'opacity-70'}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

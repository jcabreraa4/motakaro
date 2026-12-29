import { MeetingsItem } from '@workspace/meetings/components/meetings-item';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import type { MeetingData } from '@workspace/meetings/utils/meetings-data';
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
          <MeetingsItem
            key={meeting._id}
            meeting={meeting}
            actions={
              <>
                <div className="hidden sm:block">
                  <MeetingsStatus status={meeting.status} />
                </div>
                {renderMenu(meeting)}
              </>
            }
            onOpen={() => onOpen(meeting)}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

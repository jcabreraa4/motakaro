import { UserRoundIcon } from 'lucide-react';

import type { ClientMeeting } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

export function MeetingsAttendees({ meeting }: { meeting: ClientMeeting }) {
  return (
    <TitledSection title="Attendees">
      <ItemGroup>
        {meeting.attendees.map((email) => (
          <ListItem
            key={email}
            media={
              <ItemMedia>
                <Avatar size="lg">
                  <AvatarFallback>
                    <UserRoundIcon />
                  </AvatarFallback>
                </Avatar>
              </ItemMedia>
            }
            title={email}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

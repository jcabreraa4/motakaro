import { UserRoundIcon } from 'lucide-react';

import type { ClientMeeting } from '@workspace/backend/schema';
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar';

export function MeetingsAttendees({ meeting }: { meeting: ClientMeeting }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="pl-2 font-medium select-none">Attendees</h2>
      {meeting.attendees.map((email) => (
        <div
          key={email}
          className="flex items-center gap-3 p-2 text-sm"
        >
          <Avatar>
            <AvatarFallback>
              <UserRoundIcon />
            </AvatarFallback>
          </Avatar>
          <span className="truncate font-medium">{email}</span>
        </div>
      ))}
    </section>
  );
}

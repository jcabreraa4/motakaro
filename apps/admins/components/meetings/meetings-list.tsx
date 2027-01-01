import { useRouter } from 'next/navigation';

import { CalendarPlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsMenu } from '@/components/meetings/meetings-menu';

interface MeetingsListProps {
  name: string;
  email: string | undefined;
}

// Meetings of a Client or a Prospect
export function MeetingsList({ name, email }: MeetingsListProps) {
  const { push } = useRouter();

  const { records } = usePages(api.meetings.browse, email ? { search: email } : 'skip');
  const meetings = records?.filter(({ attendees }) => attendees.some((attendee) => attendee.toLowerCase() === email?.toLowerCase())); // Not Similar Emails
  const { nextMeetings, pastMeetings } = sortMeetings(meetings ?? []);

  const action = email && (
    <MeetingsCreate guest={{ name, email }}>
      <Button
        variant="ghost"
        size="sm"
      >
        <CalendarPlusIcon />
        Book Meeting
      </Button>
    </MeetingsCreate>
  );

  if (!meetings?.length) {
    return (
      <TitledSection
        title="Meetings"
        action={action}
      >
        {(meetings || !email) && <EmptyText noun="meetings" />}
      </TitledSection>
    );
  }

  return (
    <MeetingsGroup
      title="Meetings"
      action={action}
      meetings={[...nextMeetings, ...pastMeetings]}
      onOpen={(meeting) => push(`/motakaro/meetings/${meeting._id}`)}
      renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
    />
  );
}

import { useRouter } from 'next/navigation';

import { CalendarPlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { Button } from '@workspace/ui/components/button';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsMenu } from '@/components/meetings/meetings-menu';

// Only Leads of Motakaro
export function PeopleMeetings({ person }: { person: Person }) {
  const { email } = person;
  const { push } = useRouter();

  const { records: meetings } = usePages(api.meetings.browse, email ? { search: email } : 'skip');

  const action = email && (
    <MeetingsCreate guest={{ name: getPersonName(person), email }}>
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
        {(meetings || !email) && <p className="text-sm text-muted-foreground">{email ? 'There are no meetings.' : 'Add their email to book and see their meetings.'}</p>}
      </TitledSection>
    );
  }

  return (
    <MeetingsGroup
      title="Meetings"
      action={action}
      meetings={meetings}
      onOpen={(meeting) => push(`/motakaro/meetings/${meeting._id}`)}
      renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
    />
  );
}

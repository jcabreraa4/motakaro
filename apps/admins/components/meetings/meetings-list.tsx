import { useRouter } from 'next/navigation';

import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';

interface MeetingsListProps {
  clientId?: Id<'clients'>;
  organizationId?: Id<'organizations'>;
}

export function MeetingsList(props: MeetingsListProps) {
  const { push } = useRouter();

  const meetings = useQuery(api.meetings.list, props);
  const nextMeetings = meetings ? sortMeetings(meetings).nextMeetings : [];

  if (nextMeetings.length === 0) {
    return <TitledSection title="Meetings">{meetings && <p className="text-sm text-muted-foreground">There are no upcoming meetings.</p>}</TitledSection>;
  }

  return (
    <MeetingsGroup
      title="Meetings"
      meetings={nextMeetings}
      onOpen={(meeting) => push(`/motakaro/meetings/${meeting._id}`)}
      renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
    />
  );
}

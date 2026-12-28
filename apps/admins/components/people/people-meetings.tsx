import { useRouter } from 'next/navigation';

import { api } from '@workspace/backend/_generated/api';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';

// Only for the Leads of Motakaro, the Ones of the Clients Do Not Meet With the Team
export function PeopleMeetings({ email }: { email: string }) {
  const { push } = useRouter();

  const { records: meetings } = usePages(api.meetings.browse, { search: email });

  if (!meetings?.length) {
    return <TitledSection title="Meetings">{meetings && <p className="text-sm text-muted-foreground">There are no meetings.</p>}</TitledSection>;
  }

  return (
    <MeetingsGroup
      title="Meetings"
      meetings={meetings}
      onOpen={(meeting) => push(`/motakaro/meetings/${meeting._id}`)}
      renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
    />
  );
}

import { useRouter } from 'next/navigation';

import { api } from '@workspace/backend/_generated/api';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { MeetingsGroup } from '@workspace/meetings/components/meetings-group';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';

// Only Leads of Motakaro
export function PeopleMeetings({ email }: { email?: string }) {
  const { push } = useRouter();

  const { records: meetings } = usePages(api.meetings.browse, email ? { search: email } : 'skip');

  if (!meetings?.length) {
    return <TitledSection title="Meetings">{(meetings || !email) && <p className="text-sm text-muted-foreground">{email ? 'There are no meetings.' : 'Add their email to see their meetings.'}</p>}</TitledSection>;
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

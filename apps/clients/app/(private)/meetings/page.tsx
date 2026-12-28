'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { CalendarPlusIcon, HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { MeetingsAgenda } from '@workspace/meetings/components/meetings-agenda';
import { Button } from '@workspace/ui/components/button';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const meetings = useQuery(api.meetings.clientList, isLoaded ? {} : 'skip');

  const filtered = meetings?.filter((meeting) => matchesWords(toWords(meeting.name, meeting._id, meeting.organizer, ...meeting.attendees), searchFilter));

  return (
    <ListSection
      icon={HeadsetIcon}
      title="Meetings"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
      renderAction={(variant) => (
        <MeetingsCreate>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <CalendarPlusIcon />
            Book Meeting
          </Button>
        </MeetingsCreate>
      )}
    >
      {(meetings) => (
        <MeetingsAgenda
          meetings={meetings}
          onOpen={(meeting) => push(`/meetings/${meeting._id}`)}
          renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
        />
      )}
    </ListSection>
  );
}

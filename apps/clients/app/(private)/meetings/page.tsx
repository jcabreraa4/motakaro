'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { CalendarPlusIcon, HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { MeetingsAgenda } from '@workspace/meetings/components/meetings-agenda';
import { useCalendar } from '@workspace/meetings/hooks/use-calendar';
import { Button } from '@workspace/ui/components/button';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsMenu } from '@/components/meetings/meetings-menu';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: meetings, pages } = usePages(api.meetings.clientBrowse, isLoaded ? { search: searchFilter.trim() } : 'skip');
  const calendar = useCalendar(api.meetings.clientList, isLoaded ? {} : 'skip');

  return (
    <ListSection
      icon={HeadsetIcon}
      title="Meetings"
      records={meetings}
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
          pages={pages}
          calendar={calendar}
          onOpen={(meeting) => push(`/meetings/${meeting._id}`)}
          renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
        />
      )}
    </ListSection>
  );
}

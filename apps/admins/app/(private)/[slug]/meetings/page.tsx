'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { CalendarPlusIcon, HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { MeetingsAgenda } from '@workspace/meetings/components/meetings-agenda';
import { useCalendar } from '@workspace/meetings/hooks/use-calendar';
import { meetingStatuses } from '@workspace/meetings/utils/meeting-data';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { MeetingsTable } from '@/components/meetings/meetings-table';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { base, isInternal } = useLocation();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  // Motakaro Shows All Meetings
  const status = isInternal ? findOption(meetingStatuses, statusFilter) : undefined;
  const { records: meetings, pages } = usePages(api.meetings.browse, isLoaded ? { organizationId, search: searchFilter.trim(), status } : 'skip');
  const calendar = useCalendar(api.meetings.list, isLoaded && !isInternal ? { organizationId } : 'skip');

  return (
    <ListSection
      icon={HeadsetIcon}
      title="Meetings"
      records={meetings}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={isInternal ? { options: meetingStatuses, value: statusFilter, onValueChange: setStatusFilter } : undefined}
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
      {(meetings) =>
        isInternal ? (
          <MeetingsTable
            meetings={meetings}
            pages={pages}
          />
        ) : (
          <MeetingsAgenda
            meetings={meetings}
            pages={pages}
            calendar={calendar}
            onOpen={(meeting) => push(`${base}/meetings/${meeting._id}` as Route)}
            renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
          />
        )
      }
    </ListSection>
  );
}

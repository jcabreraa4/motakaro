'use client';

import type { Route } from 'next';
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
import { MeetingsTable } from '@/components/meetings/meetings-table';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

const statuses = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'finished', label: 'Finished' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'rejected', label: 'Rejected' }
];

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { base, isInternal } = useLocation();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  // Motakaro Shows All Meetings
  const meetings = useQuery(api.meetings.list, isLoaded ? { organizationId } : 'skip');

  const filtered = meetings?.filter((meeting) => {
    const matchesSearch = matchesWords(toWords(meeting.name, meeting._id, meeting.organizer, ...meeting.attendees), searchFilter);
    const matchesStatus = !isInternal || statusFilter === '' || meeting.status === statusFilter; // Only in Motakaro
    return matchesSearch && matchesStatus;
  });

  return (
    <ListSection
      icon={HeadsetIcon}
      title="Meetings"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={isInternal ? { options: statuses, value: statusFilter, onValueChange: setStatusFilter } : undefined}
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
          <MeetingsTable meetings={meetings} />
        ) : (
          <MeetingsAgenda
            meetings={meetings}
            onOpen={(meeting) => push(`${base}/meetings/${meeting._id}` as Route)}
            renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
          />
        )
      }
    </ListSection>
  );
}

'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { CalendarPlusIcon, HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { MeetingsAgenda } from '@workspace/meetings/components/meetings-agenda';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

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
  const effectiveStatusFilter = isInternal ? statusFilter : ''; // Only in Motakaro

  // Motakaro Shows All Meetings
  const meetings = useQuery(api.meetings.list, isLoaded ? { organizationId } : 'skip');

  const filtered = meetings?.filter((meeting) => {
    const matchesSearch = searchFilter === '' || [meeting.name, meeting._id, meeting.organizer, ...meeting.attendees].some((text) => text.toLowerCase().includes(searchFilter.toLowerCase()));
    const matchesStatus = effectiveStatusFilter === '' || meeting.status === effectiveStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        {isInternal && (
          <FilterSelect
            options={statuses}
            value={statusFilter}
            onValueChange={setStatusFilter}
            disabled={!meetings || meetings.length === 0}
          />
        )}
        <SearchInput
          disabled={!meetings || meetings.length === 0}
          value={searchFilter}
          onValueChange={setSearchFilter}
        />
        <MeetingsCreate>
          <Button
            variant="outline"
            className="min-w-50"
          >
            <CalendarPlusIcon />
            Book Meeting
          </Button>
        </MeetingsCreate>
      </section>
      {!meetings ? (
        <GenericLoader />
      ) : meetings.length === 0 ? (
        <EmptySection
          icon={HeadsetIcon}
          title="No Meetings Available"
          description="There are currently no meetings available."
        >
          <MeetingsCreate>
            <Button className="min-w-50">
              <CalendarPlusIcon />
              Book Meeting
            </Button>
          </MeetingsCreate>
        </EmptySection>
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={HeadsetIcon}
          title="No Meetings Found"
          description="No meetings match your search criteria."
        />
      ) : isInternal ? (
        <MeetingsTable meetings={filtered || []} />
      ) : (
        <MeetingsAgenda
          meetings={filtered || []}
          onOpen={(meeting) => push(`${base}/meetings/${meeting._id}` as Route)}
          renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
        />
      )}
    </InsetSection>
  );
}

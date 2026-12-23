'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { format } from 'date-fns';
import { CalendarPlusIcon, HeadsetIcon, SearchIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsTable } from '@/components/meetings/meetings-table';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();
  const { isInternal } = useLocation();
  const { organizationId } = useOrganizations();

  const [dateFilter] = useParams('date');
  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter] = useParams('status');
  const effectiveStatusFilter = statusFilter || 'all';

  const allMeetings = useQuery(api.meetings.list, isLoaded ? {} : 'skip');

  // Motakaro Shows All Meetings
  const meetings = isInternal ? allMeetings : allMeetings?.filter((meeting) => meeting.organizationId === organizationId);

  const filtered = meetings?.filter((meeting) => {
    const matchesSearch = searchFilter === '' || meeting.name.toLowerCase().includes(searchFilter.toLowerCase()) || meeting._id.toLowerCase().includes(searchFilter.toLowerCase()) || meeting.organizer.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = effectiveStatusFilter === 'all' || meeting.status.includes(effectiveStatusFilter);
    const matchesDate = !dateFilter || format(new Date(meeting.start), 'yyyy-MM-dd') === dateFilter;
    return matchesSearch && matchesStatus && matchesDate;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-5">
        <InputGroup className="flex-1">
          <InputGroupInput
            disabled={!meetings || meetings.length === 0}
            placeholder="Search..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchFilter('');
              }
            }}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          {searchFilter && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                className="hover:bg-transparent"
                onClick={() => setSearchFilter('')}
              >
                <KbdGroup>
                  <Kbd>
                    <XIcon />
                    ESC
                  </Kbd>
                </KbdGroup>
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        {isInternal && (
          <MeetingsCreate>
            <Button
              variant="outline"
              className="min-w-50"
            >
              <CalendarPlusIcon />
              Book Meeting
            </Button>
          </MeetingsCreate>
        )}
      </section>
      {!meetings ? (
        <GenericLoader />
      ) : meetings.length === 0 ? (
        <EmptySection
          icon={HeadsetIcon}
          title="No Meetings Available"
          description="There are currently no meetings available."
        >
          {isInternal && (
            <MeetingsCreate>
              <Button className="min-w-50">
                <CalendarPlusIcon />
                Book Meeting
              </Button>
            </MeetingsCreate>
          )}
        </EmptySection>
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={HeadsetIcon}
          title="No Meetings Found"
          description="No meetings match your search criteria."
        />
      ) : (
        <MeetingsTable meetings={filtered || []} />
      )}
    </InsetSection>
  );
}

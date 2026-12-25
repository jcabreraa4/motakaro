'use client';

import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { CalendarPlusIcon, HeadsetIcon, SearchIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { MeetingsAgenda } from '@workspace/meetings/components/meetings-agenda';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { MeetingsCreate } from '@/components/meetings/meetings-create';
import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { push } = useRouter();
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');

  const meetings = useQuery(api.meetings.clientList, isLoaded ? {} : 'skip');

  const filtered = meetings?.filter((meeting) => searchFilter === '' || [meeting.name, meeting._id, meeting.organizer, ...meeting.attendees].some((text) => text.toLowerCase().includes(searchFilter.toLowerCase())));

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
      ) : (
        <MeetingsAgenda
          meetings={filtered || []}
          onOpen={(meeting) => push(`/meetings/${meeting._id}`)}
          renderMenu={(meeting) => <MeetingsMenu meeting={meeting} />}
        />
      )}
    </InsetSection>
  );
}

'use client';

import type { Preloaded } from 'convex/react';
import { HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { MeetingsDetails } from '@workspace/meetings/components/meetings-details';
import { MeetingsHeader } from '@workspace/meetings/components/meetings-header';
import { MeetingsMessage } from '@workspace/meetings/components/meetings-message';
import { MeetingsRecordings } from '@workspace/meetings/components/meetings-recordings';
import { MeetingsTranscript } from '@workspace/meetings/components/meetings-transcript';
import { Button } from '@workspace/ui/components/button';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { Separator } from '@workspace/ui/components/separator';

import { MeetingsActions } from '@/components/meetings/meetings-actions';
import { MeetingsAttendees } from '@/components/meetings/meetings-attendees';
import { MeetingsNote } from '@/components/meetings/meetings-note';
import { MeetingsUpdate } from '@/components/meetings/meetings-update';
import { OrganizationsLink } from '@/components/organizations/organizations-link';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

function MeetingsOrganization({ meeting }: { meeting: Meeting }) {
  const { organizations } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === meeting.organizationId);
  if (organization) return <OrganizationsLink organization={organization} />;

  return (
    <MeetingsUpdate meeting={meeting}>
      <Button
        variant="ghost"
        className="px-2 text-muted-foreground"
      >
        Add Organization
      </Button>
    </MeetingsUpdate>
  );
}

interface MeetingsPageProps {
  preloaded: Preloaded<typeof api.meetings.get>;
}

export function MeetingsPage({ preloaded }: MeetingsPageProps) {
  const { base, isInternal } = useLocation();
  const { organizationId } = useOrganizations();

  return (
    <RecordPage
      preloaded={preloaded}
      icon={HeadsetIcon}
      noun="Meeting"
      title="Meetings"
      path={`${base}/meetings`}
      getName={(meeting) => meeting.name}
      canOpen={(meeting) => isInternal || meeting.organizationId === organizationId} // Hide Records From Other Organizations
    >
      {(meeting) => (
        <RecordSection
          aside={
            <>
              <MeetingsHeader meeting={meeting} />
              <MeetingsActions meeting={meeting} />
              <MeetingsDetails meeting={meeting}>
                {meeting.attribution && (
                  <DetailRow label="Attribution">
                    <p className="px-2">{meeting.attribution}</p>
                  </DetailRow>
                )}
                {isInternal && (
                  <DetailRow label="Organization">
                    <MeetingsOrganization meeting={meeting} />
                  </DetailRow>
                )}
              </MeetingsDetails>
              <Separator className="@3xl:hidden" />
              <MeetingsNote meeting={meeting} />
            </>
          }
        >
          <MeetingsAttendees meeting={meeting} />
          <MeetingsMessage meeting={meeting} />
          <MeetingsRecordings meeting={meeting} />
          <MeetingsTranscript meeting={meeting} />
        </RecordSection>
      )}
    </RecordPage>
  );
}

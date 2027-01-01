'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { MeetingsDate } from '@workspace/meetings/components/meetings-date';
import { MeetingsDetails } from '@workspace/meetings/components/meetings-details';
import { MeetingsMessage } from '@workspace/meetings/components/meetings-message';
import { MeetingsRecordings } from '@workspace/meetings/components/meetings-recordings';
import { MeetingsTranscript } from '@workspace/meetings/components/meetings-transcript';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';

import { MeetingsActions } from '@/components/meetings/meetings-actions';
import { MeetingsAttendees } from '@/components/meetings/meetings-attendees';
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
  const updateMeeting = useMutation(api.meetings.update);

  return (
    <RecordPage
      preloaded={preloaded}
      icon={HeadsetIcon}
      noun="Meeting"
      title="Meetings"
      path={`${base}/meetings`}
      getName={(meeting) => meeting.name}
      canOpen={(meeting) => isInternal || meeting.organizationId === organizationId} // Hide Other Organizations
    >
      {(meeting) => (
        <RecordSection
          title={meeting.name || 'Untitled Meeting'}
          image={<MeetingsDate meeting={meeting} />}
          details={
            <>
              <DetailField
                label="Name"
                value={meeting.name}
                onSave={(name) => void updateMeeting({ id: meeting._id, name }).catch(showConvexError)}
              />
              <MeetingsDetails meeting={meeting} />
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
            </>
          }
          actions={<MeetingsActions meeting={meeting} />}
          note={
            <RecordNote
              value={meeting.note}
              onSave={(note) => updateMeeting({ id: meeting._id, note })}
            />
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

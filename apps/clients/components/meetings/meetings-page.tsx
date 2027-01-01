'use client';

import type { Preloaded } from 'convex/react';
import { HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { MeetingsDate } from '@workspace/meetings/components/meetings-date';
import { MeetingsDetails } from '@workspace/meetings/components/meetings-details';
import { MeetingsMessage } from '@workspace/meetings/components/meetings-message';
import { MeetingsRecordings } from '@workspace/meetings/components/meetings-recordings';
import { MeetingsTranscript } from '@workspace/meetings/components/meetings-transcript';

import { MeetingsActions } from '@/components/meetings/meetings-actions';
import { MeetingsAttendees } from '@/components/meetings/meetings-attendees';

interface MeetingsPageProps {
  preloaded: Preloaded<typeof api.meetings.clientGet>;
}

export function MeetingsPage({ preloaded }: MeetingsPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={HeadsetIcon}
      noun="Meeting"
      title="Meetings"
      path="/meetings"
      getName={(meeting) => meeting.name}
    >
      {(meeting) => (
        <RecordSection
          title={meeting.name || 'Untitled Meeting'}
          image={<MeetingsDate meeting={meeting} />}
          details={<MeetingsDetails meeting={meeting} />}
          actions={<MeetingsActions meeting={meeting} />}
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

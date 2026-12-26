'use client';

import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { RecordSection } from '@workspace/layout/components/record-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { MeetingsDetails } from '@workspace/meetings/components/meetings-details';
import { MeetingsHeader } from '@workspace/meetings/components/meetings-header';
import { MeetingsMessage } from '@workspace/meetings/components/meetings-message';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

import { MeetingsActions } from '@/components/meetings/meetings-actions';
import { MeetingsAttendees } from '@/components/meetings/meetings-attendees';

interface MeetingsPageProps {
  preloaded: Preloaded<typeof api.meetings.clientGet>;
}

export function MeetingsPage({ preloaded }: MeetingsPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <MeetingsLoaded preloaded={preloaded} />;
}

function MeetingsLoaded({ preloaded }: MeetingsPageProps) {
  const { setBreadcrumbs } = useHeader();

  const meeting = usePreloadedQuery(preloaded);

  useEffect(() => {
    if (meeting) setBreadcrumbs([{ text: meeting.name || 'Untitled Meeting' }]);
    else setBreadcrumbs([{ text: '404 Not Found' }]);
    return () => setBreadcrumbs([]);
  }, [meeting, setBreadcrumbs]);

  if (!meeting) {
    return (
      <InsetSection>
        <EmptySection
          icon={HeadsetIcon}
          title="404 Not Found"
          description="The meeting record could not be found."
        >
          <FastLink href="/meetings">
            <Button>
              <HeadsetIcon />
              Check Meetings
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return (
    <RecordSection
      aside={
        <>
          <MeetingsHeader meeting={meeting} />
          <MeetingsActions meeting={meeting} />
          <MeetingsDetails meeting={meeting} />
        </>
      }
    >
      <MeetingsAttendees meeting={meeting} />
      <MeetingsMessage meeting={meeting} />
    </RecordSection>
  );
}

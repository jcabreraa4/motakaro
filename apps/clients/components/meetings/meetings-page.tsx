'use client';

import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { MeetingsDetails } from '@workspace/meetings/components/meetings-details';
import { MeetingsHeader } from '@workspace/meetings/components/meetings-header';
import { MeetingsMessage } from '@workspace/meetings/components/meetings-message';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Separator } from '@workspace/ui/components/separator';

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
    <InsetSection className="@container p-0 md:p-0">
      {/* Adapts to the Section Width, the Chatbot Can Be Open */}
      <div className="flex h-full flex-col gap-8 overflow-y-auto p-3 md:p-4 @3xl:flex-row @3xl:gap-0 @3xl:p-0">
        <aside className="flex flex-col gap-8 @3xl:w-96 @3xl:shrink-0 @3xl:gap-6 @3xl:overflow-y-auto @3xl:border-r @3xl:p-6">
          <MeetingsHeader meeting={meeting} />
          <MeetingsActions meeting={meeting} />
          <MeetingsDetails meeting={meeting} />
        </aside>
        <Separator className="@3xl:hidden" />
        <div className="flex flex-col gap-8 @3xl:flex-1 @3xl:overflow-y-auto @3xl:p-8">
          <MeetingsAttendees meeting={meeting} />
          <Separator />
          <MeetingsMessage meeting={meeting} />
        </div>
      </div>
    </InsetSection>
  );
}

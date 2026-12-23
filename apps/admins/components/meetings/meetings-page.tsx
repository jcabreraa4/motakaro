'use client';

import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { Preloaded, usePreloadedQuery } from 'convex/react';
import { HeadsetIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

interface MeetingsPageProps {
  preloaded: Preloaded<typeof api.meetings.get>;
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
    <InsetSection className="flex flex-col">
      <h1 className="text-2xl font-semibold">{meeting.name}</h1>
      <p>{meeting.note}</p>
      <p>{meeting.link}</p>
      <p>{meeting.start}</p>
      <p>{meeting.end}</p>
      <p>{meeting.organizer}</p>
      <p>{meeting.website}</p>
      <p>{meeting.attribution}</p>
    </InsetSection>
  );
}

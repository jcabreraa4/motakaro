'use client';

import type { Route } from 'next';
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
import { Separator } from '@workspace/ui/components/separator';

import { MeetingsAttendees } from '@/components/meetings/meetings-attendees';
import { MeetingsDetails } from '@/components/meetings/meetings-details';
import { MeetingsNote } from '@/components/meetings/meetings-note';
import { MeetingsToolbar } from '@/components/meetings/meetings-toolbar';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface MeetingsPageProps {
  preloaded: Preloaded<typeof api.meetings.get>;
}

export function MeetingsPage({ preloaded }: MeetingsPageProps) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <MeetingsLoaded preloaded={preloaded} />;
}

function MeetingsLoaded({ preloaded }: MeetingsPageProps) {
  const { base, isInternal } = useLocation();
  const { organizations, organizationId } = useOrganizations();
  const { setBreadcrumbs } = useHeader();

  const record = usePreloadedQuery(preloaded);

  // Hide Records From Other Organizations
  const meeting = isInternal || record?.organizationId === organizationId ? record : null;
  const organization = organizations?.find((organization) => organization._id === meeting?.organizationId);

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
          <FastLink href={`${base}/meetings` as Route}>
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
    <InsetSection className="flex flex-col gap-3 md:gap-5">
      <MeetingsToolbar
        meeting={meeting}
        organization={organization}
      />
      {/* Adapts to the Section Width, the Chatbot Can Be Open */}
      <div className="@container min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-8 @3xl:flex-row">
          <aside className="flex flex-col gap-6 px-2 @3xl:w-96 @3xl:shrink-0">
            <h1 className="text-2xl font-semibold">{meeting.name || 'Untitled Meeting'}</h1>
            <MeetingsDetails meeting={meeting} />
          </aside>
          <Separator className="@3xl:hidden" />
          <div className="flex flex-col gap-8 @3xl:flex-1">
            <MeetingsAttendees meeting={meeting} />
            {meeting.message && (
              <section className="flex flex-col gap-2 px-2">
                <h2 className="font-medium select-none">Message</h2>
                <p className="text-sm whitespace-pre-wrap text-muted-foreground">{meeting.message}</p>
              </section>
            )}
            <section className="flex flex-col gap-2">
              <h2 className="pl-2 font-medium select-none">Note</h2>
              <MeetingsNote meeting={meeting} />
            </section>
          </div>
        </div>
      </div>
    </InsetSection>
  );
}

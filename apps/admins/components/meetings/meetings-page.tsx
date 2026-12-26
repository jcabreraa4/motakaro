'use client';

import type { Route } from 'next';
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
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { Separator } from '@workspace/ui/components/separator';

import { MeetingsActions } from '@/components/meetings/meetings-actions';
import { MeetingsAttendees } from '@/components/meetings/meetings-attendees';
import { MeetingsNote } from '@/components/meetings/meetings-note';
import { MeetingsUpdate } from '@/components/meetings/meetings-update';
import { OrganizationsLink } from '@/components/organizations/organizations-link';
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
                {organization ? (
                  <OrganizationsLink organization={organization} />
                ) : (
                  <MeetingsUpdate meeting={meeting}>
                    <Button
                      variant="ghost"
                      className="px-2 text-muted-foreground"
                    >
                      Add Organization
                    </Button>
                  </MeetingsUpdate>
                )}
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
    </RecordSection>
  );
}

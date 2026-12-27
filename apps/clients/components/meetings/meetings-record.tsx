import { useQuery } from 'convex/react';
import { VideoIcon } from 'lucide-react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { MeetingsItem } from '@workspace/meetings/components/meetings-item';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { isNext } from '@workspace/meetings/utils/is-next';
import { Button } from '@workspace/ui/components/button';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function MeetingsRecord({ id }: { id: string }) {
  const meeting = useQuery(api.meetings.clientGet, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={meeting}>
      {(meeting) => (
        <MeetingsItem
          meeting={meeting}
          actions={
            <>
              {meeting.link && isNext(meeting) ? (
                <Button
                  size="sm"
                  onClick={() => window.open(meeting.link, '_blank')}
                >
                  <VideoIcon />
                  Join
                </Button>
              ) : (
                <MeetingsStatus status={meeting.status} />
              )}
              <MeetingsMenu meeting={meeting} />
            </>
          }
          onOpen={() => openRecord('meetings', meeting)}
        />
      )}
    </AgentsLoader>
  );
}

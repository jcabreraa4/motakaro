import { CalendarClockIcon, CalendarXIcon, PenIcon, VideoIcon } from 'lucide-react';

import type { Meeting, Organization } from '@workspace/backend/schema';
import { isNext } from '@workspace/meetings/utils/is-next';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { MeetingsCancel } from '@/components/meetings/meetings-cancel';
import { MeetingsReschedule } from '@/components/meetings/meetings-reschedule';
import { MeetingsUpdate } from '@/components/meetings/meetings-update';
import { OrganizationsLink } from '@/components/organizations/organizations-link';

interface MeetingsToolbarProps {
  meeting: Meeting;
  organization?: Organization;
}

export function MeetingsToolbar({ meeting, organization }: MeetingsToolbarProps) {
  return (
    <section className="flex items-center gap-1">
      <MeetingsUpdate meeting={meeting}>
        <ToolbarButton
          icon={PenIcon}
          label="Update"
        />
      </MeetingsUpdate>
      <ToolbarButton
        icon={VideoIcon}
        label="Join"
        disabled={!meeting.link || !isNext(meeting)}
        onClick={() => window.open(meeting.link, '_blank')}
      />
      <MeetingsReschedule meeting={meeting}>
        <ToolbarButton
          icon={CalendarClockIcon}
          label="Reschedule"
          disabled={!isNext(meeting)}
        />
      </MeetingsReschedule>
      <MeetingsCancel meeting={meeting}>
        <ToolbarButton
          icon={CalendarXIcon}
          label="Cancel"
          disabled={!isNext(meeting)}
        />
      </MeetingsCancel>
      {organization && (
        <OrganizationsLink
          organization={organization}
          className="ml-auto"
        />
      )}
    </section>
  );
}

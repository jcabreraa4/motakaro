import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { HeadsetIcon, StarIcon } from 'lucide-react';

import type { Meeting } from '@workspace/backend/schema';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

function MeetingsRow({ meeting }: { meeting: Meeting }) {
  const router = useRouter();
  const { base } = useLocation();
  const { organizations } = useOrganizations();

  const organization = organizations?.find((organization) => organization._id === meeting.organizationId);

  function openInternally() {
    router.push(`${base}/meetings/${meeting._id}` as Route);
  }

  return (
    <TableRow className="h-14 cursor-pointer">
      <TableCell
        onClick={openInternally}
        className="w-12.5 px-4"
      >
        <div className="relative w-fit">
          <HeadsetIcon />
          {meeting.starred && (
            <CornerIcon
              icon={StarIcon}
              label="Starred"
            />
          )}
        </div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="font-medium"
      >
        <div className="w-35 max-w-120 truncate md:w-fit">{meeting.name || 'Untitled Meeting'}</div>
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {meeting.organizationId ? organization?.name : 'None'}
      </TableCell>
      <TableCell onClick={openInternally}>
        <MeetingsStatus status={meeting.status} />
      </TableCell>
      <TableCell
        onClick={openInternally}
        className="hidden text-muted-foreground md:table-cell"
      >
        {format(new Date(meeting.start), 'MMM dd, yyyy · HH:mm')}
      </TableCell>
      <TableCell className="text-right">
        <MeetingsMenu meeting={meeting} />
      </TableCell>
    </TableRow>
  );
}

export function MeetingsTable({ meetings }: { meetings: Meeting[] }) {
  const { nextMeetings, pastMeetings } = sortMeetings(meetings);
  const sortedMeetings = [...nextMeetings, ...pastMeetings];

  const starredMeetings = sortedMeetings.filter((meeting) => meeting.starred);
  const nonStarredMeetings = sortedMeetings.filter((meeting) => !meeting.starred);

  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-none hover:bg-transparent">
            <TableHead>Name</TableHead>
            <TableHead>&nbsp;</TableHead>
            <TableHead className="hidden md:table-cell">Organization</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="hidden md:table-cell">Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...starredMeetings, ...nonStarredMeetings].map((meeting) => (
            <MeetingsRow
              key={meeting._id}
              meeting={meeting}
            />
          ))}
        </TableBody>
      </Table>
    </section>
  );
}

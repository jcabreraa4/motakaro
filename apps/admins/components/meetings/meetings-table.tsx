import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { HeadsetIcon } from 'lucide-react';

import type { Meeting } from '@workspace/backend/schema';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { sortMeetings } from '@workspace/meetings/utils/sort-meetings';
import { DataTable } from '@workspace/ui/components/custom/data-table';
import { starredFirst } from '@workspace/ui/lib/starred-first';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface MeetingRow extends Meeting {
  organization?: string;
}

const isStarred = (meeting: Meeting) => meeting.starred;

const columns = createColumns<MeetingRow>(({ accessor, name, actions }) => [
  name({
    isStarred,
    getName: (meeting) => meeting.name || 'Untitled Meeting',
    renderIcon: () => <HeadsetIcon />
  }),
  accessor('organization', {
    header: 'Organization',
    meta: { className: 'hidden md:table-cell' },
    cell: ({ row, getValue }) => <span className="text-muted-foreground">{row.original.organizationId ? getValue() : 'None'}</span>
  }),
  accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <MeetingsStatus status={getValue()} />
  }),
  accessor('start', {
    header: 'Date',
    meta: { className: 'hidden md:table-cell' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{format(getValue(), 'MMM dd, yyyy · HH:mm')}</span>
  }),
  actions((meeting) => <MeetingsMenu meeting={meeting} />)
]);

export function MeetingsTable({ meetings }: { meetings: Meeting[] }) {
  const { push } = useRouter();
  const { base } = useLocation();
  const { getName } = useOrganizations();

  const rows = meetings.map((meeting) => ({ ...meeting, organization: getName(meeting.organizationId) }));
  const { nextMeetings, pastMeetings } = sortMeetings(rows);

  return (
    <DataTable
      columns={columns}
      records={starredFirst([...nextMeetings, ...pastMeetings], isStarred)}
      onOpen={({ _id }) => push(`${base}/meetings/${_id}` as Route)}
    />
  );
}

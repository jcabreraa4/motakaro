import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { format } from 'date-fns';
import { HeadsetIcon } from 'lucide-react';

import type { Meeting } from '@workspace/backend/schema';
import { MeetingsStatus } from '@workspace/meetings/components/meetings-status';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { createColumns } from '@workspace/ui/lib/table-columns';

import { MeetingsMenu } from '@/components/meetings/meetings-menu';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface MeetingRow extends Meeting {
  organization?: string;
}

const columns = createColumns<MeetingRow>(({ accessor, name, actions }) => [
  name({
    isStarred: (meeting) => meeting.starred,
    getName: (meeting) => meeting.name || 'Untitled Meeting',
    renderIcon: () => <HeadsetIcon />
  }),
  accessor('organization', {
    header: 'Organization',
    meta: { className: 'hidden @2xl:table-cell' },
    cell: ({ row, getValue }) => <span className="block max-w-35 truncate text-muted-foreground">{row.original.organizationId ? getValue() : 'None'}</span>
  }),
  accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <MeetingsStatus status={getValue()} />
  }),
  accessor('start', {
    header: 'Date',
    meta: { className: 'hidden @3xl:table-cell' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{format(getValue(), 'MMM dd, yyyy · HH:mm')}</span>
  }),
  actions((meeting) => <MeetingsMenu meeting={meeting} />)
]);

export function MeetingsTable({ meetings, pages }: { meetings: Meeting[]; pages: TablePages }) {
  const { push } = useRouter();
  const { base } = useLocation();
  const { getName } = useOrganizations();

  return (
    <DataTable
      columns={columns}
      records={meetings.map((meeting) => ({ ...meeting, organization: getName(meeting.organizationId) }))}
      pages={pages}
      onOpen={({ _id }) => push(`${base}/meetings/${_id}` as Route)}
    />
  );
}

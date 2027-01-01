import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { ContactRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { PeopleMenu } from '@workspace/crm/components/people-menu';
import { PeopleStatus } from '@workspace/crm/components/people-status';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';
import { getPersonName, peopleStatuses } from '@workspace/crm/utils/people-data';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { SelectionStatus } from '@workspace/layout/components/selection-status';
import { Badge } from '@workspace/ui/components/badge';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { LinkBadge } from '@workspace/ui/components/custom/link-badge';
import { createColumns } from '@workspace/ui/lib/table-columns';

const columns = createColumns<Person>(({ accessor, name, updated, actions }) => [
  name({
    isStarred: (person) => person.starred,
    getName: getPersonName,
    renderIcon: () => <ContactRoundIcon />
  }),
  accessor((person) => person.company, {
    id: 'company',
    header: 'Company',
    meta: { className: 'hidden @2xl:table-cell' },
    cell: ({ row, getValue }) => (
      <div className="flex items-center gap-2 text-muted-foreground">
        <span className="max-w-40 truncate">{getValue() || 'None'}</span>
        {row.original.companies.length > 1 && <Badge variant="outline">+{row.original.companies.length - 1}</Badge>}
      </div>
    )
  }),
  accessor((person) => person.email, {
    id: 'email',
    header: 'Email',
    enableSorting: false,
    meta: { className: 'hidden @4xl:table-cell' },
    cell: ({ getValue }) => (
      <LinkBadge
        text={getValue()}
        href={`mailto:${getValue()}`}
      />
    )
  }),
  accessor((person) => person.status, {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => <PeopleStatus status={row.original.status} />
  }),
  updated(),
  actions((person) => <PeopleMenu person={person} />)
]);

export function PeopleTable({ people, pages }: { people: Person[]; pages: TablePages }) {
  const { push } = useRouter();
  const getPath = useCrmPath();
  const updatePerson = useMutation(api.people.update);
  const removePerson = useMutation(api.people.remove);

  return (
    <DataTable
      columns={columns}
      records={people}
      pages={pages}
      onOpen={(person) => push(getPath('prospects', person))}
      renderSelection={(people) => (
        <>
          <SelectionStatus
            options={peopleStatuses}
            records={people}
            onUpdate={updatePerson}
          />
          <SelectionRemove
            records={people}
            onRemove={removePerson}
          />
        </>
      )}
    />
  );
}

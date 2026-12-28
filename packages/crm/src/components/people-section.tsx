import { ContactRoundIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { PeopleCreate } from '@workspace/crm/components/people-create';
import { PeopleTable } from '@workspace/crm/components/people-table';
import { peopleStatuses } from '@workspace/crm/utils/people-data';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

// The Organization Is Only Needed in Admins
export function PeopleSection({ organizationId }: { organizationId?: Id<'organizations'> }) {
  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const status = findOption(peopleStatuses, statusFilter);
  const { records: people, pages } = usePages(api.people.browse, { organizationId, search: searchFilter.trim(), status });

  return (
    <ListSection
      icon={ContactRoundIcon}
      title="People"
      records={people}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: peopleStatuses, value: statusFilter, onValueChange: setStatusFilter }}
      renderAction={(variant) => (
        <PeopleCreate organizationId={organizationId}>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Person
          </Button>
        </PeopleCreate>
      )}
    >
      {(people) => (
        <PeopleTable
          people={people}
          pages={pages}
        />
      )}
    </ListSection>
  );
}

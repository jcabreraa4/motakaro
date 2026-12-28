import { BuildingIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { CompaniesCreate } from '@workspace/crm/components/companies-create';
import { CompaniesTable } from '@workspace/crm/components/companies-table';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { Button } from '@workspace/ui/components/button';

// The Organization Is Only Needed in Admins
export function CompaniesSection({ organizationId }: { organizationId?: Id<'organizations'> }) {
  const [searchFilter, setSearchFilter] = useParams('search');

  const { records: companies, pages } = usePages(api.companies.browse, { organizationId, search: searchFilter.trim() });

  return (
    <ListSection
      icon={BuildingIcon}
      title="Companies"
      records={companies}
      search={searchFilter}
      onSearch={setSearchFilter}
      renderAction={(variant) => (
        <CompaniesCreate organizationId={organizationId}>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Company
          </Button>
        </CompaniesCreate>
      )}
    >
      {(companies) => (
        <CompaniesTable
          companies={companies}
          pages={pages}
        />
      )}
    </ListSection>
  );
}

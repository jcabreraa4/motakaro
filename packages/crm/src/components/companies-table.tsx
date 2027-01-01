import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { BuildingIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { CompaniesMenu } from '@workspace/crm/components/companies-menu';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';
import { SelectionRemove } from '@workspace/layout/components/selection-remove';
import { DataTable, type TablePages } from '@workspace/ui/components/custom/data-table';
import { LinkBadge } from '@workspace/ui/components/custom/link-badge';
import { createColumns } from '@workspace/ui/lib/table-columns';

const columns = createColumns<Company>(({ accessor, name, updated, actions }) => [
  name({
    isStarred: (company) => company.starred,
    getName: (company) => company.name || 'Untitled Company',
    renderIcon: () => <BuildingIcon />
  }),
  accessor((company) => company.website, {
    id: 'website',
    header: 'Website',
    meta: { className: 'hidden @2xl:table-cell' },
    cell: ({ getValue }) => (
      <LinkBadge
        text={getValue()}
        href={`https://${getValue()}`}
      />
    )
  }),
  accessor((company) => company.industry, {
    id: 'industry',
    header: 'Industry',
    meta: { className: 'hidden @5xl:table-cell' },
    cell: ({ getValue }) => <span className="block max-w-40 truncate text-muted-foreground">{getValue() ?? 'None'}</span>
  }),
  updated(),
  actions((company) => <CompaniesMenu company={company} />)
]);

export function CompaniesTable({ companies, pages }: { companies: Company[]; pages: TablePages }) {
  const { push } = useRouter();
  const getPath = useCrmPath();
  const removeCompany = useMutation(api.companies.remove);

  return (
    <DataTable
      columns={columns}
      records={companies}
      pages={pages}
      onOpen={(company) => push(getPath('companies', company))}
      renderSelection={(companies) => (
        <SelectionRemove
          records={companies}
          onRemove={removeCompany}
        />
      )}
    />
  );
}

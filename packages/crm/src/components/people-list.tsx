import { PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { PeopleCreate } from '@workspace/crm/components/people-create';
import { PeopleItem } from '@workspace/crm/components/people-item';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup } from '@workspace/ui/components/item';

export function PeopleList({ company }: { company: Company }) {
  const { records: people, pages } = usePages(api.people.browse, { companyId: company._id, search: '' });

  return (
    <TitledSection
      title="Prospects"
      action={
        <PeopleCreate
          organizationId={company.organizationId}
          company={company}
        >
          <Button
            variant="ghost"
            size="sm"
          >
            <PlusIcon />
            Create Prospect
          </Button>
        </PeopleCreate>
      }
    >
      {people?.length === 0 && <EmptyText noun="prospects" />}
      <ItemGroup>
        {people?.map((person) => (
          <PeopleItem
            key={person._id}
            person={person}
            companyId={company._id}
          />
        ))}
      </ItemGroup>
      {pages.hasMore && (
        <Button
          variant="ghost"
          onClick={pages.loadMore}
        >
          Show More
        </Button>
      )}
    </TitledSection>
  );
}

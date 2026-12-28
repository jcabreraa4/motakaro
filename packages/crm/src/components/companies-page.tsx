'use client';

import type { Preloaded } from 'convex/react';
import { BuildingIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { CompaniesDetails } from '@workspace/crm/components/companies-details';
import { CompaniesNote } from '@workspace/crm/components/companies-note';
import { PeopleList } from '@workspace/crm/components/people-list';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { Separator } from '@workspace/ui/components/separator';

interface CompaniesPageProps {
  preloaded: Preloaded<typeof api.companies.get>;
  path: string;
  canOpen?: (company: Company) => boolean;
}

export function CompaniesPage({ preloaded, path, canOpen }: CompaniesPageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={BuildingIcon}
      noun="Company"
      title="Companies"
      path={path}
      getName={(company) => company.name}
      canOpen={canOpen}
    >
      {(company) => (
        <RecordSection
          aside={
            <>
              <h1 className="truncate text-2xl leading-11 font-semibold">{company.name}</h1>
              <CompaniesDetails company={company} />
              <Separator />
              <CompaniesNote company={company} />
            </>
          }
        >
          <PeopleList company={company} />
        </RecordSection>
      )}
    </RecordPage>
  );
}

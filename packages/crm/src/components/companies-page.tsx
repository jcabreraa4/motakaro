'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { BuildingIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { CompaniesDetails } from '@workspace/crm/components/companies-details';
import { PeopleList } from '@workspace/crm/components/people-list';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';

interface CompaniesPageProps {
  preloaded: Preloaded<typeof api.companies.get>;
  path: string;
  canOpen?: (company: Company) => boolean;
}

export function CompaniesPage({ preloaded, path, canOpen }: CompaniesPageProps) {
  const updateCompany = useMutation(api.companies.update);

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
          title={company.name}
          details={<CompaniesDetails company={company} />}
          note={
            <RecordNote
              value={company.note}
              onSave={(note) => updateCompany({ id: company._id, note })}
            />
          }
        >
          <PeopleList company={company} />
        </RecordSection>
      )}
    </RecordPage>
  );
}

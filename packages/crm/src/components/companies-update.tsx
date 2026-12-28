import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { CompaniesFields, type CompanyInfo } from '@workspace/crm/components/companies-fields';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { showConvexError } from '@workspace/sentry/utils/show-error';

export function CompaniesUpdate({ company, children }: { company: Company; children: React.ReactNode }) {
  const updateCompany = useMutation(api.companies.update);

  const original: CompanyInfo = {
    name: company.name,
    note: company.note,
    starred: company.starred,
    website: company.website ?? '',
    industry: company.industry ?? '',
    size: company.size ?? '',
    country: company.country ?? '',
    phone: company.phone ?? '',
    linkedin: company.linkedin ?? ''
  };

  return (
    <RecordSheet
      noun="Company"
      action="update"
      original={original}
      isValid={(info) => !!info.name.trim()}
      onSave={(info) => updateCompany({ id: company._id, ...info })}
      onError={showConvexError}
      trigger={children}
    >
      {(info, setInfo) => (
        <CompaniesFields
          info={info}
          setInfo={setInfo}
          original={original}
        />
      )}
    </RecordSheet>
  );
}

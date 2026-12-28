import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { CompaniesFields, emptyCompany } from '@workspace/crm/components/companies-fields';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { showConvexError } from '@workspace/sentry/utils/show-error';

interface CompaniesCreateProps {
  organizationId?: Id<'organizations'>;
  children: React.ReactNode;
}

export function CompaniesCreate({ organizationId, children }: CompaniesCreateProps) {
  const createCompany = useMutation(api.companies.create);

  return (
    <RecordSheet
      noun="Company"
      action="create"
      original={emptyCompany}
      isValid={(info) => !!info.name.trim()}
      onSave={(info) => createCompany({ ...info, organizationId })}
      onError={showConvexError}
      trigger={children}
    >
      {(info, setInfo) => (
        <CompaniesFields
          info={info}
          setInfo={setInfo}
        />
      )}
    </RecordSheet>
  );
}

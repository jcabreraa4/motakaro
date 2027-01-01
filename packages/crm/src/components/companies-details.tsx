import { useMutation } from 'convex/react';
import { format } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { companyFields } from '@workspace/crm/utils/companies-data';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { getFieldLink } from '@workspace/ui/lib/field-link';

export function CompaniesDetails({ company }: { company: Company }) {
  const updateCompany = useMutation(api.companies.update);

  function handleUpdate(data: Partial<Pick<Company, 'name' | (typeof companyFields)[number]['key']>>) {
    updateCompany({ id: company._id, ...data }).catch(showConvexError);
  }

  return (
    <>
      <DetailField
        required
        label="Name"
        value={company.name}
        onSave={(name) => handleUpdate({ name })}
      />
      {companyFields.map(({ key, label }) => (
        <DetailField
          key={key}
          label={label}
          value={company[key]}
          link={getFieldLink(key, company[key])}
          onSave={(value) => handleUpdate({ [key]: value })}
        />
      ))}
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(company._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
    </>
  );
}

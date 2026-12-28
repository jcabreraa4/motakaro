import { useMutation } from 'convex/react';
import { format } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { companyFields } from '@workspace/crm/utils/companies-data';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function CompaniesDetails({ company }: { company: Company }) {
  const updateCompany = useMutation(api.companies.update);

  function handleUpdate(data: Partial<Pick<Company, 'name' | (typeof companyFields)[number]['key']>>) {
    updateCompany({ id: company._id, ...data }).catch(showConvexError);
  }

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(company._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
      <DetailRow label="Name">
        <InlineField
          required
          label="Name"
          value={company.name}
          placeholder="Add Name"
          onSave={(name) => handleUpdate({ name })}
        />
      </DetailRow>
      {companyFields.map(({ key, label }) => (
        <DetailRow
          key={key}
          label={label}
        >
          <InlineField
            label={label}
            value={company[key]}
            placeholder={`Add ${label}`}
            onSave={(value) => handleUpdate({ [key]: value })}
          />
        </DetailRow>
      ))}
    </section>
  );
}

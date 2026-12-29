import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function CompaniesNote({ company }: { company: Company }) {
  const updateCompany = useMutation(api.companies.update);

  function handleNote(note: string) {
    updateCompany({ id: company._id, note }).catch(showError);
  }

  return (
    <InlineField
      isMultiline
      label="Note"
      value={company.note}
      placeholder="What do they do and why are they a good fit?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed @3xl:min-h-9 @3xl:flex-1 @3xl:basis-0"
    />
  );
}

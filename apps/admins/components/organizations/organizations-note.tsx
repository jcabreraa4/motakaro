import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

export function OrganizationsNote({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);

  function handleNote(note: string) {
    updateOrganization({ id: organization._id, note }).catch(showError);
  }

  return (
    <InlineField
      isMultiline
      label="Note"
      value={organization.note}
      placeholder="Who are they and what do they do?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed @3xl:min-h-9 @3xl:flex-1 @3xl:basis-0"
    />
  );
}

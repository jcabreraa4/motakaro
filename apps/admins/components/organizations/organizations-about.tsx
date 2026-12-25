import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';

import { OrganizationsField } from '@/components/organizations/organizations-field';

export function OrganizationsAbout({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);

  function handleNote(note: string) {
    updateOrganization({ id: organization._id, note }).catch(() => toast.error('An internal error has occurred.'));
  }

  return (
    <OrganizationsField
      multiline
      label="About"
      value={organization.note}
      placeholder="Who are they and what do they do?"
      onSave={handleNote}
      className="min-h-40 resize-none leading-relaxed"
    />
  );
}

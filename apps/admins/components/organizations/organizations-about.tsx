import { useAction, useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';

import { OrganizationsField } from '@/components/organizations/organizations-field';
import { OrganizationsLogo } from '@/components/organizations/organizations-logo';

export function OrganizationsAbout({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);
  const renameOrganization = useAction(api.organizations.rename);

  function handleName(name: string) {
    renameOrganization({ clerkId: organization.clerkId, name })
      .then(() => toast.success('Organization renamed successfully.'))
      .catch(() => toast.error('An internal error has occurred.'));
  }

  function handleNote(note: string) {
    updateOrganization({ id: organization._id, note }).catch(() => toast.error('An internal error has occurred.'));
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <OrganizationsLogo organization={organization} />
        <OrganizationsField
          required
          label="Name"
          value={organization.name}
          placeholder="Untitled Organization"
          onSave={handleName}
          className="h-11 text-2xl font-semibold md:text-2xl"
        />
      </div>
      <OrganizationsField
        multiline
        label="About"
        value={organization.note}
        placeholder="Who are they and what do they do?"
        onSave={handleNote}
        className="min-h-40 resize-none text-base leading-relaxed md:text-base"
      />
    </section>
  );
}

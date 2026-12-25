import { useAction } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { InlineField } from '@workspace/ui/components/custom/inline-field';

import { OrganizationsLogo } from '@/components/organizations/organizations-logo';

export function OrganizationsHeader({ organization }: { organization: Organization }) {
  const renameOrganization = useAction(api.organizations.rename);

  function handleName(name: string) {
    renameOrganization({ clerkId: organization.clerkId, name })
      .then(() => toast.success('Organization renamed successfully.'))
      .catch(showError);
  }

  return (
    <div className="flex items-center gap-2">
      <OrganizationsLogo organization={organization} />
      <InlineField
        required
        label="Name"
        value={organization.name}
        placeholder="Untitled Organization"
        onSave={handleName}
        className="h-11 text-2xl font-semibold md:text-2xl"
      />
    </div>
  );
}

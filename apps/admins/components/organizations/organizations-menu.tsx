import { useMutation } from 'convex/react';
import { PenIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';

import { OrganizationsUpdate } from '@/components/organizations/organizations-update';

export function OrganizationsMenu({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);

  return (
    <ActionsMenu>
      <OrganizationsUpdate organization={organization}>
        <ActionsItem
          icon={PenIcon}
          label="Update Organization"
          isKeptOpen
        />
      </OrganizationsUpdate>
      <ActionsStar
        noun="Organization"
        isStarred={organization.starred}
        onUpdate={(starred) => updateOrganization({ id: organization._id, starred })}
      />
      <ActionsOpen path={`/motakaro/organizations/${organization._id}`} />
    </ActionsMenu>
  );
}

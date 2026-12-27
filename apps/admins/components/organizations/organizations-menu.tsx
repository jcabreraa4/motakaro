import { useMutation } from 'convex/react';
import { ExternalLinkIcon, PenIcon, StarIcon, StarOffIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

import { OrganizationsUpdate } from '@/components/organizations/organizations-update';

export function OrganizationsMenu({ organization }: { organization: Organization }) {
  const updateOrganization = useMutation(api.organizations.update);

  function openExternally() {
    window.open(`/motakaro/organizations/${organization._id}`, '_blank');
  }

  function handleUpdate() {
    updateOrganization({ id: organization._id, starred: !organization.starred })
      .then(() => toast.success(organization.starred ? 'Organization unstarred successfully.' : 'Organization starred successfully.'))
      .catch(showError);
  }

  return (
    <ActionsMenu>
      <OrganizationsUpdate organization={organization}>
        <DropdownMenuItem
          className="cursor-pointer"
          onSelect={(e) => e.preventDefault()}
        >
          <PenIcon />
          Update Organization
        </DropdownMenuItem>
      </OrganizationsUpdate>
      <DropdownMenuItem
        className="cursor-pointer"
        onSelect={(e) => {
          e.preventDefault();
          handleUpdate();
        }}
      >
        {organization.starred ? <StarOffIcon /> : <StarIcon />}
        {organization.starred ? 'Unmark as Favorite' : 'Mark as Favorite'}
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={openExternally}
        className="cursor-pointer"
      >
        <ExternalLinkIcon />
        Open in a new Tab
      </DropdownMenuItem>
    </ActionsMenu>
  );
}

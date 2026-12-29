import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Company } from '@workspace/backend/schema';
import { CompaniesRemove } from '@workspace/crm/components/companies-remove';
import { CompaniesUpdate } from '@workspace/crm/components/companies-update';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

export function CompaniesMenu({ company }: { company: Company }) {
  const getPath = useCrmPath();
  const updateCompany = useMutation(api.companies.update);

  return (
    <ActionsMenu>
      <CompaniesUpdate company={company}>
        <ActionsItem
          icon={PenIcon}
          label="Update Company"
          isKeptOpen
        />
      </CompaniesUpdate>
      <ActionsStar
        noun="Company"
        isStarred={company.starred}
        onUpdate={(starred) => updateCompany({ id: company._id, starred })}
      />
      <ActionsOpen path={getPath('companies', company)} />
      <DropdownMenuSeparator />
      <CompaniesRemove id={company._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Company"
          isKeptOpen
        />
      </CompaniesRemove>
    </ActionsMenu>
  );
}

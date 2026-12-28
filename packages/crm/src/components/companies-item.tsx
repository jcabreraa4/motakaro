import { BuildingIcon } from 'lucide-react';

import { AgentsRecord } from '@workspace/agents/components/agents-record';
import { useOpenPath } from '@workspace/agents/hooks/use-open-path';
import type { Company } from '@workspace/backend/schema';
import { CompaniesMenu } from '@workspace/crm/components/companies-menu';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';

// In the Lists and in the Chat
export function CompaniesItem({ company }: { company: Company }) {
  const getPath = useCrmPath();
  const openPath = useOpenPath();

  return (
    <AgentsRecord
      icon={BuildingIcon}
      title={company.name || 'Untitled Company'}
      description={[company.industry, company.website].filter(Boolean).join(' · ')}
      isStarred={company.starred}
      actions={<CompaniesMenu company={company} />}
      onOpen={() => openPath(getPath('companies', company))}
    />
  );
}

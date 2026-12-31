import { BuildingIcon } from 'lucide-react';

import { AgentsRecord } from '@workspace/agents/components/agents-record';
import { useOpenPath } from '@workspace/agents/hooks/use-open-path';
import type { Company } from '@workspace/backend/schema';
import { CompaniesMenu } from '@workspace/crm/components/companies-menu';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';

interface CompaniesItemProps {
  company: Company;
  role?: string; // Of a Person
  badge?: React.ReactNode;
  children?: React.ReactNode; // Actions of a Person
}

// In Lists and Chat
export function CompaniesItem({ company, role, badge, children }: CompaniesItemProps) {
  const getPath = useCrmPath();
  const openPath = useOpenPath();

  return (
    <AgentsRecord
      icon={BuildingIcon}
      title={company.name || 'Untitled Company'}
      description={[role, company.industry, company.website].filter(Boolean).join(' · ')}
      isStarred={company.starred}
      actions={
        <>
          {badge}
          <CompaniesMenu company={company}>{children}</CompaniesMenu>
        </>
      }
      onOpen={() => openPath(getPath('companies', company))}
    />
  );
}

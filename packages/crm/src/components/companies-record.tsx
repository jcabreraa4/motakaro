import { useQuery } from 'convex/react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { CompaniesItem } from '@workspace/crm/components/companies-item';

export function CompaniesRecord({ id }: { id: string }) {
  const company = useQuery(api.companies.get, { id });

  return <AgentsLoader record={company}>{(company) => <CompaniesItem company={company} />}</AgentsLoader>;
}

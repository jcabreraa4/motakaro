import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';

export function CompaniesName({ id }: { id: string }) {
  const company = useQuery(api.companies.get, { id });

  return company?.name;
}

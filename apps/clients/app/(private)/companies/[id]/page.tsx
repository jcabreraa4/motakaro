import { preloadQuery } from 'convex/nextjs';

import { api } from '@workspace/backend/_generated/api';
import { CompaniesPage } from '@workspace/crm/components/companies-page';

import { runConvex } from '@/server/run-convex';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { token } = await runConvex();
  const company = await preloadQuery(api.companies.get, { id }, { token });

  return (
    <CompaniesPage
      preloaded={company}
      path="/companies"
    />
  );
}

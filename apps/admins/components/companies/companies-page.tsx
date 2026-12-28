'use client';

import type { Preloaded } from 'convex/react';

import type { api } from '@workspace/backend/_generated/api';
import { CompaniesPage as CrmPage } from '@workspace/crm/components/companies-page';

import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface CompaniesPageProps {
  preloaded: Preloaded<typeof api.companies.get>;
}

export function CompaniesPage({ preloaded }: CompaniesPageProps) {
  const { base } = useLocation();
  const { organizationId } = useOrganizations();

  return (
    <CrmPage
      preloaded={preloaded}
      path={`${base}/companies`}
      canOpen={(company) => company.organizationId === organizationId} // Hide Records From Other Organizations
    />
  );
}

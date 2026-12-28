'use client';

import { CompaniesSection } from '@workspace/crm/components/companies-section';

import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { organizationId } = useOrganizations();

  return <CompaniesSection organizationId={organizationId} />;
}

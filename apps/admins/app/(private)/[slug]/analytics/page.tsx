'use client';

import { AnalyticsSection } from '@workspace/crm/components/analytics-section';

import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { organizationId } = useOrganizations();

  return <AnalyticsSection organizationId={organizationId} />;
}

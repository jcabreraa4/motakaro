'use client';

import { PeopleSection } from '@workspace/crm/components/people-section';

import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { organizationId } = useOrganizations();

  return <PeopleSection organizationId={organizationId} />;
}

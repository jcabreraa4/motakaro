'use client';

import { AccountsSection } from '@workspace/publishing/components/accounts-section';

import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { organizationId } = useOrganizations();

  return <AccountsSection organizationId={organizationId} />;
}

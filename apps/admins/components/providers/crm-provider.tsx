'use client';

import { CrmPathContext } from '@workspace/crm/hooks/use-crm-path';

import { useRecordPath } from '@/hooks/use-record-path';

export function CrmProvider({ children }: { children: React.ReactNode }) {
  const getPath = useRecordPath();

  return <CrmPathContext value={getPath}>{children}</CrmPathContext>;
}

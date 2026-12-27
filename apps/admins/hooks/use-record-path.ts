import type { Route } from 'next';

import type { Id } from '@workspace/backend/_generated/dataModel';

import { useOrganizations } from '@/hooks/use-organizations';

// Records Open in Their Organization, Wherever the User Is
export function useRecordPath() {
  const { organizations } = useOrganizations();

  return (section: string, record: { _id: string; organizationId?: Id<'organizations'> }) => {
    const organization = organizations?.find((organization) => organization._id === record.organizationId);
    return `/${organization?.slug ?? 'motakaro'}/${section}/${record._id}` as Route;
  };
}

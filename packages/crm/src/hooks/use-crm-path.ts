import type { Route } from 'next';
import { createContext, useContext } from 'react';

import type { Id } from '@workspace/backend/_generated/dataModel';

type GetPath = (section: 'people' | 'companies', record: { _id: string; organizationId?: Id<'organizations'> }) => Route;

// Admins Opens the Records Inside Their Organization, so It Gives Its Own Paths
export const CrmPathContext = createContext<GetPath>((section, record) => `/${section}/${record._id}` as Route);

export function useCrmPath() {
  return useContext(CrmPathContext);
}

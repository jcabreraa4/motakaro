import type { Route } from 'next';
import { createContext, useContext } from 'react';

import type { Id } from '@workspace/backend/_generated/dataModel';

type GetPath = (section: 'prospects' | 'companies', record: { _id: string; organizationId?: Id<'organizations'> }) => Route;

// Admins Has Others
export const CrmPathContext = createContext<GetPath>((section, record) => `/${section}/${record._id}` as Route);

export function useCrmPath() {
  return useContext(CrmPathContext);
}

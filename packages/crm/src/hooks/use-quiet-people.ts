import { useQuery } from 'convex/react';
import { startOfToday, subDays } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';

const quietDays = 14;

// Opportunities Without Movement
export function useQuietPeople(args: { organizationId?: Id<'organizations'> } | 'skip') {
  const before = subDays(startOfToday(), quietDays).getTime();

  return useQuery(api.people.review, args === 'skip' ? args : { ...args, before });
}

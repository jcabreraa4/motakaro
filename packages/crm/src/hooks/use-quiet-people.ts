import { useQuery } from 'convex/react';
import { startOfToday, subDays } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { quietDays } from '@workspace/backend/utils/metrics';

// Opportunities Without Movement
export function useQuietPeople(args: { organizationId?: Id<'organizations'> } | 'skip') {
  const before = subDays(startOfToday(), quietDays).getTime();

  return useQuery(api.people.review, args === 'skip' ? args : { ...args, before });
}

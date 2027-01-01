import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { getPersonName } from '@workspace/crm/utils/people-data';

export function PeopleName({ id }: { id: string }) {
  const person = useQuery(api.people.get, { id });

  return person && getPersonName(person);
}

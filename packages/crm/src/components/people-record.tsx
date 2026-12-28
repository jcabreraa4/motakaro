import { useQuery } from 'convex/react';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { PeopleItem } from '@workspace/crm/components/people-item';

export function PeopleRecord({ id }: { id: string }) {
  const person = useQuery(api.people.get, { id });

  return <AgentsLoader record={person}>{(person) => <PeopleItem person={person} />}</AgentsLoader>;
}

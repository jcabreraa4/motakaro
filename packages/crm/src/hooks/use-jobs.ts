import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Person, PersonCompany } from '@workspace/backend/schema';

// Saves Every Company, Main One First
export function useJobs(person: Person) {
  const updatePerson = useMutation(api.people.update);

  return (companies: Pick<PersonCompany, 'id' | 'role'>[]) => updatePerson({ id: person._id, companies: companies.map(({ id, role }) => ({ id, role })) });
}

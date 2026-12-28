import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { PeopleFields, type PersonInfo } from '@workspace/crm/components/people-fields';
import { getPersonCompany } from '@workspace/crm/utils/people-data';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { showConvexError } from '@workspace/sentry/utils/show-error';

export function PeopleUpdate({ person, children }: { person: Person; children: React.ReactNode }) {
  const updatePerson = useMutation(api.people.update);

  const original: PersonInfo = {
    name: person.name,
    surname: person.surname,
    note: person.note,
    starred: person.starred,
    status: person.status,
    company: getPersonCompany(person),
    role: person.role ?? '',
    email: person.email ?? '',
    phone: person.phone ?? '',
    linkedin: person.linkedin ?? ''
  };

  return (
    <RecordSheet
      noun="Person"
      action="update"
      original={original}
      isValid={(info) => !!info.name.trim()}
      onSave={({ company, ...info }) => updatePerson({ id: person._id, ...info, companyId: company?._id ?? null })}
      onError={showConvexError}
      trigger={children}
    >
      {(info, setInfo) => (
        <PeopleFields
          info={info}
          setInfo={setInfo}
          original={original}
          organizationId={person.organizationId}
        />
      )}
    </RecordSheet>
  );
}

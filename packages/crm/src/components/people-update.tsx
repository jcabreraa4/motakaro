import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { PeopleFields, type PersonInfo, isPersonValid, toPersonData } from '@workspace/crm/components/people-fields';
import { formatValue, getPersonCompany } from '@workspace/crm/utils/people-data';
import { RecordSheet } from '@workspace/layout/components/record-sheet';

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
    linkedin: person.linkedin ?? '',
    source: person.source ?? 'none',
    value: formatValue(person.value),
    lostReason: person.lostReason ?? ''
  };

  return (
    <RecordSheet
      noun="Prospect"
      action="update"
      original={original}
      isValid={isPersonValid}
      onSave={(info) => updatePerson({ id: person._id, ...toPersonData(info), companyId: info.company?._id ?? null })}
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

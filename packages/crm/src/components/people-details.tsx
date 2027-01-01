import { useMutation } from 'convex/react';
import { format } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { CompaniesSelect } from '@workspace/crm/components/companies-select';
import { StatusSelect } from '@workspace/crm/components/status-select';
import { getPersonCompany, personFields } from '@workspace/crm/utils/people-data';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { cn } from '@workspace/ui/lib/utils';

const inlineClass = 'w-full border-transparent bg-transparent shadow-none hover:bg-muted dark:bg-transparent'; // Like the Other Fields

type PersonUpdate = Partial<Pick<Person, 'name' | 'surname' | 'status' | (typeof personFields)[number]['key']>> & { companyId?: Person['companyId'] | null };

export function PeopleDetails({ person }: { person: Person }) {
  const updatePerson = useMutation(api.people.update);

  function handleUpdate(data: PersonUpdate) {
    updatePerson({ id: person._id, ...data }).catch(showConvexError);
  }

  return (
    <>
      <DetailField
        required
        label="Name"
        value={person.name}
        onSave={(name) => handleUpdate({ name })}
      />
      <DetailField
        label="Surname"
        value={person.surname}
        onSave={(surname) => handleUpdate({ surname })}
      />
      <DetailRow label="Status">
        <StatusSelect
          value={person.status}
          onValueChange={(status) => handleUpdate({ status })}
          className={cn(inlineClass, 'px-2 text-base md:text-sm')}
        />
      </DetailRow>
      <DetailRow label="Company">
        <CompaniesSelect
          key={person.company}
          organizationId={person.organizationId}
          value={getPersonCompany(person)}
          onValueChange={(company) => handleUpdate({ companyId: company?._id ?? null })}
          className={cn(inlineClass, '[&_input]:px-2 [&_input]:text-ellipsis')}
        />
      </DetailRow>
      {personFields.map(({ key, label }) => (
        <DetailField
          key={key}
          label={label}
          value={person[key]}
          onSave={(value) => handleUpdate({ [key]: value })}
        />
      ))}
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(person._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
    </>
  );
}

import { useMutation } from 'convex/react';
import { format } from 'date-fns';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { CompaniesSelect } from '@workspace/crm/components/companies-select';
import { StatusSelect } from '@workspace/crm/components/status-select';
import { getPersonCompany, personFields } from '@workspace/crm/utils/people-data';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { InlineField } from '@workspace/ui/components/custom/inline-field';
import { cn } from '@workspace/ui/lib/utils';

const inlineClass = 'w-full border-transparent bg-transparent shadow-none hover:bg-muted dark:bg-transparent'; // Like the Other Fields

type PersonUpdate = Partial<Pick<Person, 'name' | 'surname' | 'status' | (typeof personFields)[number]['key']>> & { companyId?: Person['companyId'] | null };

export function PeopleDetails({ person }: { person: Person }) {
  const updatePerson = useMutation(api.people.update);

  function handleUpdate(data: PersonUpdate) {
    updatePerson({ id: person._id, ...data }).catch(showConvexError);
  }

  return (
    <section className="flex flex-col gap-0.5">
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(person._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
      <DetailRow label="Status">
        <StatusSelect
          value={person.status}
          onValueChange={(status) => handleUpdate({ status })}
          className={cn(inlineClass, 'px-2')}
        />
      </DetailRow>
      <DetailRow label="Company">
        <CompaniesSelect
          key={person.company}
          organizationId={person.organizationId}
          value={getPersonCompany(person)}
          onValueChange={(company) => handleUpdate({ companyId: company?._id ?? null })}
          className={inlineClass}
        />
      </DetailRow>
      <DetailRow label="Name">
        <InlineField
          required
          label="Name"
          value={person.name}
          placeholder="Add Name"
          onSave={(name) => handleUpdate({ name })}
        />
      </DetailRow>
      <DetailRow label="Surname">
        <InlineField
          label="Surname"
          value={person.surname}
          placeholder="Add Surname"
          onSave={(surname) => handleUpdate({ surname })}
        />
      </DetailRow>
      {personFields.map(({ key, label }) => (
        <DetailRow
          key={key}
          label={label}
        >
          <InlineField
            label={label}
            value={person[key]}
            placeholder={`Add ${label}`}
            onSave={(value) => handleUpdate({ [key]: value })}
          />
        </DetailRow>
      ))}
    </section>
  );
}

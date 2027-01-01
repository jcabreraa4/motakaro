import { useMutation } from 'convex/react';
import type { FunctionArgs } from 'convex/server';
import { format } from 'date-fns';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { CompaniesSelect } from '@workspace/crm/components/companies-select';
import { PeopleStatus } from '@workspace/crm/components/people-status';
import { formatValue, getPersonCompany, parseValue, peopleSources, peopleStatuses, personFields } from '@workspace/crm/utils/people-data';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { DetailField } from '@workspace/ui/components/custom/detail-field';
import { DetailRow } from '@workspace/ui/components/custom/detail-row';
import { DetailSelect } from '@workspace/ui/components/custom/detail-select';
import { getFieldLink } from '@workspace/ui/lib/field-link';
import { cn } from '@workspace/ui/lib/utils';

const inlineClass = 'w-full border-transparent bg-transparent shadow-none hover:bg-muted dark:bg-transparent'; // Like the Other Fields

type PersonUpdate = Omit<FunctionArgs<typeof api.people.update>, 'id'>;

export function PeopleDetails({ person }: { person: Person }) {
  const updatePerson = useMutation(api.people.update);

  function handleUpdate(data: PersonUpdate) {
    updatePerson({ id: person._id, ...data }).catch(showConvexError);
  }

  function handleValue(text: string) {
    const value = parseValue(text);
    if (value === undefined) toast.error('Value not valid.');
    else handleUpdate({ value });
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
      <DetailSelect
        label="Status"
        options={peopleStatuses}
        value={person.status}
        onValueChange={(status) => handleUpdate({ status })}
        renderValue={(status) => <PeopleStatus status={status} />}
      />
      {person.status === 'lost' && (
        <DetailField
          label="Reason"
          value={person.lostReason}
          onSave={(lostReason) => handleUpdate({ lostReason })}
        />
      )}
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
          link={getFieldLink(key, person[key])}
          onSave={(value) => handleUpdate({ [key]: value })}
        />
      ))}
      <DetailSelect
        label="Source"
        options={peopleSources}
        value={person.source ?? 'none'}
        onValueChange={(source) => handleUpdate({ source: source === 'none' ? null : source })}
        renderValue={(source) => (source === 'none' ? <span className="text-muted-foreground">Add Source</span> : undefined)}
      />
      <DetailField
        label="Value"
        value={formatValue(person.value)}
        onSave={handleValue}
      />
      <DetailRow label="Created">
        <p className="px-2">{format(new Date(person._creationTime), 'MMM dd, yyyy')}</p>
      </DetailRow>
    </>
  );
}

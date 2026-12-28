import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { PeopleFields, emptyPerson } from '@workspace/crm/components/people-fields';
import type { CompanyOption } from '@workspace/crm/utils/people-data';
import { RecordSheet } from '@workspace/layout/components/record-sheet';
import { showConvexError } from '@workspace/sentry/utils/show-error';

interface PeopleCreateProps {
  organizationId?: Id<'organizations'>;
  company?: CompanyOption; // Selected From the Start
  children: React.ReactNode;
}

export function PeopleCreate({ organizationId, company, children }: PeopleCreateProps) {
  const createPerson = useMutation(api.people.create);

  return (
    <RecordSheet
      noun="Person"
      action="create"
      original={{ ...emptyPerson, company: company ?? null }}
      isValid={(info) => !!info.name.trim()}
      onSave={({ company, ...info }) => createPerson({ ...info, companyId: company?._id, organizationId })}
      onError={showConvexError}
      trigger={children}
    >
      {(info, setInfo) => (
        <PeopleFields
          info={info}
          setInfo={setInfo}
          organizationId={organizationId}
        />
      )}
    </RecordSheet>
  );
}

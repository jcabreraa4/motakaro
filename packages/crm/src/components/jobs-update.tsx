import { useState } from 'react';

import { SaveIcon } from 'lucide-react';

import type { Person, PersonCompany } from '@workspace/backend/schema';
import { useJobs } from '@workspace/crm/hooks/use-jobs';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { TextField } from '@workspace/ui/components/custom/text-field';

interface JobsUpdateProps {
  person: Person;
  job: PersonCompany;
  children: React.ReactNode;
}

export function JobsUpdate({ person, job, children }: JobsUpdateProps) {
  const saveJobs = useJobs(person);

  const [role, setRole] = useState('');

  return (
    <ActionDialog
      isFocused
      title="Update Role"
      description={`What ${getPersonName(person)} does in ${job.name}.`}
      icon={SaveIcon}
      success="Role updated successfully."
      onOpen={() => setRole(job.role ?? '')}
      onAction={() => saveJobs(person.companies.map((company) => (company.id === job.id ? { ...company, role } : company)))}
      trigger={children}
    >
      <TextField
        label="Role"
        placeholder="Head of Sales"
        value={role}
        onValueChange={setRole}
      />
    </ActionDialog>
  );
}

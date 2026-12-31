import { useState } from 'react';

import { PlusIcon } from 'lucide-react';

import type { Person } from '@workspace/backend/schema';
import { CompaniesSelect } from '@workspace/crm/components/companies-select';
import { useJobs } from '@workspace/crm/hooks/use-jobs';
import { type CompanyOption, getPersonName } from '@workspace/crm/utils/people-data';
import { ActionDialog } from '@workspace/layout/components/action-dialog';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';

const emptyInfo = { company: null as CompanyOption | null, role: '' };

export function JobsCreate({ person, children }: { person: Person; children: React.ReactNode }) {
  const saveJobs = useJobs(person);

  const [info, setInfo] = useState(emptyInfo);

  return (
    <ActionDialog
      title="Add Company"
      description={`Choose a company of ${getPersonName(person)}.`}
      icon={PlusIcon}
      disabled={!info.company}
      success="Company added successfully."
      onOpen={() => setInfo(emptyInfo)}
      onAction={() => saveJobs([...person.companies, { id: info.company!._id, role: info.role }])}
      trigger={children}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="company">Company</Label>
        <CompaniesSelect
          id="company"
          organizationId={person.organizationId}
          value={info.company}
          onValueChange={(company) => setInfo({ ...info, company })}
        />
      </div>
      <TextField
        label="Role"
        placeholder="Head of Sales"
        value={info.role}
        onValueChange={(role) => setInfo({ ...info, role })}
      />
    </ActionDialog>
  );
}

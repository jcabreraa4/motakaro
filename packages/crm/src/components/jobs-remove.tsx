import type { Person, PersonCompany } from '@workspace/backend/schema';
import { useJobs } from '@workspace/crm/hooks/use-jobs';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

interface JobsRemoveProps {
  person: Person;
  job: PersonCompany;
  children: React.ReactNode;
}

export function JobsRemove({ person, job, children }: JobsRemoveProps) {
  const saveJobs = useJobs(person);

  return (
    <RemoveDialog
      noun="Company"
      action="Remove"
      description={`${getPersonName(person)} will no longer be in ${job.name}. The company will not be deleted.`}
      onRemove={() => saveJobs(person.companies.filter((company) => company.id !== job.id))}
    >
      {children}
    </RemoveDialog>
  );
}

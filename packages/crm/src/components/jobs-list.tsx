import { useQuery } from 'convex/react';
import { ArrowUpIcon, BriefcaseIcon, PlusIcon, TrashIcon } from 'lucide-react';
import { toast } from 'sonner';

import { AgentsLoader } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import type { Person, PersonCompany } from '@workspace/backend/schema';
import { CompaniesItem } from '@workspace/crm/components/companies-item';
import { JobsCreate } from '@workspace/crm/components/jobs-create';
import { JobsRemove } from '@workspace/crm/components/jobs-remove';
import { JobsUpdate } from '@workspace/crm/components/jobs-update';
import { useJobs } from '@workspace/crm/hooks/use-jobs';
import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';
import { ItemGroup } from '@workspace/ui/components/item';

function JobsItem({ person, job }: { person: Person; job: PersonCompany }) {
  const company = useQuery(api.companies.get, { id: job.id });
  const saveJobs = useJobs(person);

  const isMain = job.id === person.companyId;

  function handleMain() {
    saveJobs([job, ...person.companies.filter((company) => company.id !== job.id)])
      .then(() => toast.success('Company updated successfully.'))
      .catch(showConvexError);
  }

  return (
    <AgentsLoader record={company}>
      {(company) => (
        <CompaniesItem
          company={company}
          role={job.role}
          badge={
            isMain &&
            person.companies.length > 1 && (
              <StatusBadge
                status="main"
                variant="outline"
              />
            )
          }
        >
          <JobsUpdate
            person={person}
            job={job}
          >
            <ActionsItem
              icon={BriefcaseIcon}
              label="Update Role"
              isKeptOpen
            />
          </JobsUpdate>
          {!isMain && (
            <ActionsItem
              icon={ArrowUpIcon}
              label="Make Main"
              onClick={handleMain}
            />
          )}
          <DropdownMenuSeparator />
          <JobsRemove
            person={person}
            job={job}
          >
            <ActionsItem
              icon={TrashIcon}
              label="Remove Company"
              isKeptOpen
            />
          </JobsRemove>
        </CompaniesItem>
      )}
    </AgentsLoader>
  );
}

// Companies of a Person
export function JobsList({ person }: { person: Person }) {
  return (
    <TitledSection
      title="Companies"
      action={
        <JobsCreate person={person}>
          <Button
            variant="ghost"
            size="sm"
          >
            <PlusIcon />
            Add Company
          </Button>
        </JobsCreate>
      }
    >
      {person.companies.length === 0 && <EmptyText noun="companies" />}
      <ItemGroup>
        {person.companies.map((job) => (
          <JobsItem
            key={job.id}
            person={person}
            job={job}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

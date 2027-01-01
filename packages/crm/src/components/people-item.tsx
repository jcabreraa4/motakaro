import { ContactRoundIcon } from 'lucide-react';

import { AgentsRecord } from '@workspace/agents/components/agents-record';
import { useOpenPath } from '@workspace/agents/hooks/use-open-path';
import type { Person } from '@workspace/backend/schema';
import { PeopleMenu } from '@workspace/crm/components/people-menu';
import { PeopleStatus } from '@workspace/crm/components/people-status';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';
import { getPersonName } from '@workspace/crm/utils/people-data';

// In Lists and Chat
export function PeopleItem({ person, companyId = person.companyId }: { person: Person; companyId?: Person['companyId'] }) {
  const getPath = useCrmPath();
  const openPath = useOpenPath();

  const job = person.companies.find(({ id }) => id === companyId);

  return (
    <AgentsRecord
      icon={ContactRoundIcon}
      title={getPersonName(person)}
      description={[job ? job.role : person.role, job?.name].filter(Boolean).join(' · ') || person.email}
      isStarred={person.starred}
      actions={
        <>
          <PeopleStatus status={person.status} />
          <PeopleMenu person={person} />
        </>
      }
      onOpen={() => openPath(getPath('prospects', person))}
    />
  );
}

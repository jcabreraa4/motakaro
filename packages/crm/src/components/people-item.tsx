import { ContactRoundIcon } from 'lucide-react';

import { AgentsRecord } from '@workspace/agents/components/agents-record';
import { useOpenPath } from '@workspace/agents/hooks/use-open-path';
import type { Person } from '@workspace/backend/schema';
import { PeopleMenu } from '@workspace/crm/components/people-menu';
import { PeopleStatus } from '@workspace/crm/components/people-status';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';
import { getPersonName } from '@workspace/crm/utils/people-data';

// In the Lists and in the Chat
export function PeopleItem({ person }: { person: Person }) {
  const getPath = useCrmPath();
  const openPath = useOpenPath();

  return (
    <AgentsRecord
      icon={ContactRoundIcon}
      title={getPersonName(person)}
      description={[person.role, person.company].filter(Boolean).join(' · ') || person.email}
      isStarred={person.starred}
      actions={
        <>
          <PeopleStatus status={person.status} />
          <PeopleMenu person={person} />
        </>
      }
      onOpen={() => openPath(getPath('people', person))}
    />
  );
}

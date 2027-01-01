'use client';

import type { Preloaded } from 'convex/react';

import type { api } from '@workspace/backend/_generated/api';
import { PeoplePage as CrmPage } from '@workspace/crm/components/people-page';
import { getPersonName } from '@workspace/crm/utils/people-data';

import { MeetingsList } from '@/components/meetings/meetings-list';
import { PeopleEnrich } from '@/components/people/people-enrich';
import { TasksList } from '@/components/tasks/tasks-list';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

interface PeoplePageProps {
  preloaded: Preloaded<typeof api.people.get>;
}

export function PeoplePage({ preloaded }: PeoplePageProps) {
  const { base, isInternal } = useLocation();
  const { organizationId } = useOrganizations();

  return (
    <CrmPage
      preloaded={preloaded}
      path={`${base}/prospects`}
      canOpen={(person) => person.organizationId === organizationId} // Hide Other Organizations
      renderActions={(person) => <PeopleEnrich person={person} />}
    >
      {(person) => (
        <>
          <TasksList person={person} />
          {isInternal && (
            <MeetingsList
              name={getPersonName(person)}
              email={person.email}
            />
          )}
        </>
      )}
    </CrmPage>
  );
}

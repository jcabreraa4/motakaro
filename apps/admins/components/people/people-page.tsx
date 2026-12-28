'use client';

import type { Preloaded } from 'convex/react';

import type { api } from '@workspace/backend/_generated/api';
import { PeoplePage as CrmPage } from '@workspace/crm/components/people-page';

import { PeopleEnrich } from '@/components/people/people-enrich';
import { PeopleMeetings } from '@/components/people/people-meetings';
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
      path={`${base}/people`}
      canOpen={(person) => person.organizationId === organizationId} // Hide Records From Other Organizations
      renderActions={(person) => <PeopleEnrich person={person} />}
    >
      {(person) => isInternal && person.email && <PeopleMeetings email={person.email} />}
    </CrmPage>
  );
}

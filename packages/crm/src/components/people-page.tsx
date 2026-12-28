'use client';

import type { Preloaded } from 'convex/react';
import { ContactRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { CompaniesRecord } from '@workspace/crm/components/companies-record';
import { PeopleDetails } from '@workspace/crm/components/people-details';
import { PeopleNote } from '@workspace/crm/components/people-note';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { Separator } from '@workspace/ui/components/separator';

interface PeoplePageProps {
  preloaded: Preloaded<typeof api.people.get>;
  path: string;
  canOpen?: (person: Person) => boolean;
  renderActions?: (person: Person) => React.ReactNode;
  children?: (person: Person) => React.ReactNode; // Sections That Only One App Has
}

export function PeoplePage({ preloaded, path, canOpen, renderActions, children }: PeoplePageProps) {
  return (
    <RecordPage
      preloaded={preloaded}
      icon={ContactRoundIcon}
      noun="Person"
      title="People"
      path={path}
      getName={getPersonName}
      canOpen={canOpen}
    >
      {(person) => (
        <RecordSection
          aside={
            <>
              <h1 className="truncate text-2xl leading-11 font-semibold">{getPersonName(person)}</h1>
              <PeopleDetails person={person} />
              {renderActions?.(person)}
              <Separator />
              <PeopleNote person={person} />
            </>
          }
        >
          <TitledSection title="Company">{person.companyId ? <CompaniesRecord id={person.companyId} /> : <p className="text-sm text-muted-foreground">There is no company.</p>}</TitledSection>
          {children?.(person)}
        </RecordSection>
      )}
    </RecordPage>
  );
}

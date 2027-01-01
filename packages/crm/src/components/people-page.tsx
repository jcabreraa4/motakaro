'use client';

import { type Preloaded, useMutation } from 'convex/react';
import { ContactRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { JobsList } from '@workspace/crm/components/jobs-list';
import { PeopleActivity } from '@workspace/crm/components/people-activity';
import { PeopleDetails } from '@workspace/crm/components/people-details';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { RecordNote } from '@workspace/layout/components/record-note';
import { RecordPage } from '@workspace/layout/components/record-page';
import { RecordSection } from '@workspace/layout/components/record-section';

interface PeoplePageProps {
  preloaded: Preloaded<typeof api.people.get>;
  path: string;
  canOpen?: (person: Person) => boolean;
  renderActions?: (person: Person) => React.ReactNode;
  children?: (person: Person) => React.ReactNode; // Sections of One App
}

export function PeoplePage({ preloaded, path, canOpen, renderActions, children }: PeoplePageProps) {
  const updatePerson = useMutation(api.people.update);

  return (
    <RecordPage
      preloaded={preloaded}
      icon={ContactRoundIcon}
      noun="Prospect"
      title="Prospects"
      path={path}
      getName={getPersonName}
      canOpen={canOpen}
    >
      {(person) => (
        <RecordSection
          title={getPersonName(person)}
          details={<PeopleDetails person={person} />}
          actions={renderActions?.(person)}
          note={
            <RecordNote
              value={person.note}
              onSave={(note) => updatePerson({ id: person._id, note })}
            />
          }
        >
          <JobsList person={person} />
          {children?.(person)}
          <PeopleActivity person={person} />
        </RecordSection>
      )}
    </RecordPage>
  );
}

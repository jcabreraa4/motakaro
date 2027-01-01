import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { PeopleStatus } from '@workspace/crm/components/people-status';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { formatAgo } from '@workspace/ui/lib/format-ago';

interface ActivityRowProps {
  date: number;
  children: React.ReactNode;
}

function ActivityRow({ date, children }: ActivityRowProps) {
  return (
    <li className="flex min-h-11 items-center gap-2 px-3">
      {children}
      <span className="ml-auto text-muted-foreground">{formatAgo(date)}</span>
    </li>
  );
}

// Each Status of a Person
export function PeopleActivity({ person }: { person: Person }) {
  const stages = useQuery(api.stages.list, { personId: person._id });

  if (!stages) return null;

  return (
    <TitledSection title="Activity">
      <ul className="divide-y rounded-lg border text-sm">
        {stages
          .filter(({ previous }) => previous)
          .map(({ _id, status, date }) => (
            <ActivityRow
              key={_id}
              date={date}
            >
              Moved to
              <PeopleStatus status={status} />
            </ActivityRow>
          ))}
        <ActivityRow date={person._creationTime}>Created</ActivityRow>
      </ul>
    </TitledSection>
  );
}

import type { Person } from '@workspace/backend/schema';
import { PeopleItem } from '@workspace/crm/components/people-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup } from '@workspace/ui/components/item';

interface PeopleGroupProps {
  title: string;
  people: Person[];
}

export function PeopleGroup({ title, people }: PeopleGroupProps) {
  if (people.length === 0) return null;

  return (
    <TitledSection title={title}>
      <ItemGroup>
        {people.map((person) => (
          <PeopleItem
            key={person._id}
            person={person}
          />
        ))}
      </ItemGroup>
    </TitledSection>
  );
}

import { useMutation } from 'convex/react';
import { PenIcon, TrashIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { PeopleRemove } from '@workspace/crm/components/people-remove';
import { PeopleUpdate } from '@workspace/crm/components/people-update';
import { useCrmPath } from '@workspace/crm/hooks/use-crm-path';
import { ActionsStar } from '@workspace/layout/components/actions-star';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ActionsOpen } from '@workspace/ui/components/custom/actions-open';
import { DropdownMenuSeparator } from '@workspace/ui/components/dropdown-menu';

export function PeopleMenu({ person }: { person: Person }) {
  const getPath = useCrmPath();
  const updatePerson = useMutation(api.people.update);

  return (
    <ActionsMenu>
      <PeopleUpdate person={person}>
        <ActionsItem
          icon={PenIcon}
          label="Update Prospect"
          isKeptOpen
        />
      </PeopleUpdate>
      <ActionsStar
        noun="Prospect"
        isStarred={person.starred}
        onUpdate={(starred) => updatePerson({ id: person._id, starred })}
      />
      <ActionsOpen path={getPath('prospects', person)} />
      <DropdownMenuSeparator />
      <PeopleRemove id={person._id}>
        <ActionsItem
          icon={TrashIcon}
          label="Delete Prospect"
          isKeptOpen
        />
      </PeopleRemove>
    </ActionsMenu>
  );
}

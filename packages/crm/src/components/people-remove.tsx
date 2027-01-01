import { useMutation } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { RemoveDialog } from '@workspace/layout/components/remove-dialog';

export function PeopleRemove({ id, children }: { id: Id<'people'>; children: React.ReactNode }) {
  const removePerson = useMutation(api.people.remove);

  return (
    <RemoveDialog
      noun="Prospect"
      onRemove={() => removePerson({ id })}
    >
      {children}
    </RemoveDialog>
  );
}

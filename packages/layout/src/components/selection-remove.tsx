import { TrashIcon } from 'lucide-react';

import { RemoveDialog } from '@workspace/layout/components/remove-dialog';
import { Button } from '@workspace/ui/components/button';

interface SelectionRemoveProps<Id extends string> {
  records: { _id: Id }[];
  onRemove: (args: { id: Id }) => Promise<unknown>;
}

// Deletes Several Records
export function SelectionRemove<Id extends string>({ records, onRemove }: SelectionRemoveProps<Id>) {
  return (
    <RemoveDialog
      noun="Selection"
      description={`It has ${records.length} ${records.length === 1 ? 'record' : 'records'} and this cannot be undone.`}
      onRemove={() => Promise.all(records.map(({ _id }) => onRemove({ id: _id })))}
    >
      <Button
        size="sm"
        variant="ghost"
      >
        <TrashIcon />
        Delete
      </Button>
    </RemoveDialog>
  );
}

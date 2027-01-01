import { ChevronsUpDownIcon } from 'lucide-react';
import { toast } from 'sonner';

import { showConvexError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import type { Option } from '@workspace/ui/lib/find-option';

interface SelectionStatusProps<Id extends string, Status extends string> {
  options: Option<Status>[];
  records: { _id: Id }[];
  onUpdate: (args: { id: Id; status: Status }) => Promise<unknown>;
}

// Moves Several Records
export function SelectionStatus<Id extends string, Status extends string>({ options, records, onUpdate }: SelectionStatusProps<Id, Status>) {
  function handleStatus(status: Status) {
    Promise.all(records.map(({ _id }) => onUpdate({ id: _id, status })))
      .then(() => toast.success('Selection updated successfully.'))
      .catch(showConvexError);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          variant="ghost"
        >
          <ChevronsUpDownIcon />
          Status
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="center"
      >
        <DropdownMenuGroup>
          {options.map(({ value, label }) => (
            <DropdownMenuItem
              key={value}
              onSelect={() => handleStatus(value)}
            >
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

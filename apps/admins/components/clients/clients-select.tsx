import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';

interface ClientsSelectProps {
  id?: string;
  organizationId?: Id<'organizations'>;
  value: string;
  onValueChange: (id: Id<'clients'>) => void;
}

export function ClientsSelect({ id, organizationId, value, onValueChange }: ClientsSelectProps) {
  const clients = useQuery(api.memberships.list, organizationId ? { organizationId } : 'skip');

  return (
    <Select
      value={value}
      onValueChange={(value) => onValueChange(value as Id<'clients'>)}
    >
      <SelectTrigger
        id={id}
        disabled={!clients?.length}
        className="w-full"
      >
        <SelectValue placeholder={clients?.length === 0 ? 'No Clients Available' : 'Select Client'} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {clients?.map((client) => (
            <SelectItem
              key={client._id}
              value={client._id}
            >
              {client.name} {client.surname}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

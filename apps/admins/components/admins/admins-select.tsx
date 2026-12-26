import { useQuery } from 'convex/react';
import { ChevronDownIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';
import { cn } from '@workspace/ui/lib/utils';

interface AdminsSelectProps {
  id?: string;
  value: Id<'admins'>[];
  onValueChange: (value: Id<'admins'>[]) => void;
  className?: string;
}

export function AdminsSelect({ id, value, onValueChange, className }: AdminsSelectProps) {
  const admins = useQuery(api.admins.list, {});

  const selected = admins?.filter((admin) => value.includes(admin._id));

  // Keeps the Order of the List
  function handleSelect(id: Id<'admins'>, checked: boolean) {
    const ids = admins?.map((admin) => admin._id) ?? [];
    onValueChange(ids.filter((adminId) => (adminId === id ? checked : value.includes(adminId))));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          id={id}
          variant="outline"
          className={cn('w-full justify-between font-normal', className)}
        >
          <span className="truncate">{selected?.map((admin) => `${admin.name} ${admin.surname}`).join(', ') || 'None'}</span>
          <ChevronDownIcon className="text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {admins?.map((admin) => (
          <DropdownMenuCheckboxItem
            key={admin._id}
            checked={value.includes(admin._id)}
            onCheckedChange={(checked) => handleSelect(admin._id, checked)}
            onSelect={(e) => e.preventDefault()} // Stays Open to Select Several
          >
            {admin.name} {admin.surname}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

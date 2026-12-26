import { UserRoundIcon } from 'lucide-react';

import type { Client } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';

export function ClientsHeader({ client }: { client: Client }) {
  return (
    <div className="flex h-11 items-center gap-4">
      <Avatar size="lg">
        <AvatarImage
          src={client.avatar}
          alt={client.name}
        />
        <AvatarFallback>
          <UserRoundIcon />
        </AvatarFallback>
      </Avatar>
      <h1 className="truncate text-2xl font-semibold">{`${client.name} ${client.surname}`}</h1>
    </div>
  );
}

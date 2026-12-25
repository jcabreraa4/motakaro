import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { UserRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Client, Meeting } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';

function AttendeesItem({ email, client }: { email: string; client?: Client }) {
  return (
    <div className="flex items-center gap-3 rounded-md p-2 text-sm hover:bg-muted">
      <Avatar>
        <AvatarImage
          src={client?.avatar}
          alt={client?.name}
        />
        <AvatarFallback>
          <UserRoundIcon />
        </AvatarFallback>
      </Avatar>
      <div className="grid min-w-0">
        <span className="truncate font-medium">{client ? `${client.name} ${client.surname}` : email}</span>
        <span className="truncate text-muted-foreground">{client ? email : 'Not a client'}</span>
      </div>
    </div>
  );
}

export function MeetingsAttendees({ meeting }: { meeting: Meeting }) {
  const clients = useQuery(api.clients.list, {});

  return (
    <section className="flex flex-col gap-2">
      <h2 className="pl-2 font-medium select-none">Attendees</h2>
      {clients &&
        meeting.attendees.map((email) => {
          const client = clients.find((client) => client.email.toLowerCase() === email.toLowerCase());
          const item = (
            <AttendeesItem
              key={email}
              email={email}
              client={client}
            />
          );
          if (!client) return item;
          return (
            <FastLink
              key={email}
              href={`/motakaro/clients/${client._id}`}
            >
              {item}
            </FastLink>
          );
        })}
    </section>
  );
}

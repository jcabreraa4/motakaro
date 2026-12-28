import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { UserRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

export function MeetingsAttendees({ meeting }: { meeting: Meeting }) {
  const clients = useQuery(api.clients.list, { emails: meeting.attendees });

  return (
    <TitledSection title="Attendees">
      <ItemGroup>
        {clients &&
          meeting.attendees.map((email) => {
            const client = clients.find((client) => client.email.toLowerCase() === email.toLowerCase());
            return (
              <ListItem
                key={email}
                media={
                  <ItemMedia>
                    <Avatar size="lg">
                      <AvatarImage
                        src={client?.avatar}
                        alt={client?.name}
                      />
                      <AvatarFallback>
                        <UserRoundIcon />
                      </AvatarFallback>
                    </Avatar>
                  </ItemMedia>
                }
                title={client ? `${client.name} ${client.surname}` : email}
                description={client ? email : 'Not a client'}
                trigger={client && <FastLink href={`/motakaro/clients/${client._id}`} />}
              />
            );
          })}
      </ItemGroup>
    </TitledSection>
  );
}

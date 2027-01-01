import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { UserRoundIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Meeting } from '@workspace/backend/schema';
import { PeopleStatus } from '@workspace/crm/components/people-status';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup, ItemMedia } from '@workspace/ui/components/item';

export function MeetingsAttendees({ meeting }: { meeting: Meeting }) {
  const clients = useQuery(api.clients.list, { emails: meeting.attendees });
  const people = useQuery(api.people.list, { emails: meeting.attendees });

  return (
    <TitledSection title="Attendees">
      <ItemGroup>
        {clients &&
          people &&
          meeting.attendees.map((email) => {
            const client = clients.find((client) => client.email.toLowerCase() === email.toLowerCase());
            const person = client ? undefined : people.find((person) => person.email === email.toLowerCase());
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
                title={client ? `${client.name} ${client.surname}` : person ? getPersonName(person) : email}
                description={client || person ? email : 'Not a client'}
                actions={person && <PeopleStatus status={person.status} />}
                trigger={client ? <FastLink href={`/motakaro/clients/${client._id}`} /> : person && <FastLink href={`/motakaro/prospects/${person._id}`} />}
              />
            );
          })}
      </ItemGroup>
    </TitledSection>
  );
}

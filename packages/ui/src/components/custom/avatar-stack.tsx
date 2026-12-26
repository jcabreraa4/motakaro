import { UserRoundIcon } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from '@workspace/ui/components/avatar';

const maxAvatars = 3;

interface AvatarStackProps {
  people: { _id: string; name: string; avatar: string }[];
}

export function AvatarStack({ people }: AvatarStackProps) {
  return (
    <AvatarGroup>
      {people.slice(0, maxAvatars).map((person) => (
        <Avatar
          key={person._id}
          size="sm"
        >
          <AvatarImage
            src={person.avatar}
            alt={person.name}
          />
          <AvatarFallback>
            <UserRoundIcon className="size-4" />
          </AvatarFallback>
        </Avatar>
      ))}
      {people.length > maxAvatars && <AvatarGroupCount className="text-xs">+{people.length - maxAvatars}</AvatarGroupCount>}
    </AvatarGroup>
  );
}

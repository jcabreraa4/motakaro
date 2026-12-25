import { UserRoundIcon } from 'lucide-react';

import type { Author } from '@workspace/agents/utils/message-author';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';

export function AgentsAvatar({ author }: { author: Author }) {
  return (
    <Avatar
      size="sm"
      title={author.name}
    >
      <AvatarImage
        src={author.avatar}
        alt={author.name}
      />
      <AvatarFallback>
        <UserRoundIcon className="size-4" />
      </AvatarFallback>
    </Avatar>
  );
}

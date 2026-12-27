import { UserRoundIcon } from 'lucide-react';

import type { Author } from '@workspace/agents/utils/message-author';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';

export function AgentsAvatar({ author }: { author: Author }) {
  return (
    <TextTooltip text={author.name}>
      <Avatar size="sm">
        <AvatarImage
          src={author.avatar}
          alt={author.name}
        />
        <AvatarFallback>
          <UserRoundIcon className="size-4" />
        </AvatarFallback>
      </Avatar>
    </TextTooltip>
  );
}

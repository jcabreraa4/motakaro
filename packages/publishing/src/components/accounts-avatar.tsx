import type { Account } from '@workspace/backend/schema';
import { PlatformIcon } from '@workspace/publishing/components/platform-icon';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';

interface AccountsAvatarProps extends React.ComponentProps<typeof Avatar> {
  account: Account;
}

export function AccountsAvatar({ account, ...props }: AccountsAvatarProps) {
  return (
    <Avatar {...props}>
      <AvatarImage
        src={account.avatar}
        alt={account.name}
      />
      <AvatarFallback>
        <PlatformIcon platform={account.platform} />
      </AvatarFallback>
    </Avatar>
  );
}

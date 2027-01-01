import type { Route } from 'next';

import { FastLink } from '@fast-link/next';
import { useQuery } from 'convex/react';
import { PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import type { PostData } from '@workspace/backend/schema';
import { AccountsAvatar } from '@workspace/publishing/components/accounts-avatar';
import { PlatformIcon } from '@workspace/publishing/components/platform-icon';
import { Button } from '@workspace/ui/components/button';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ToggleGroup, ToggleGroupItem } from '@workspace/ui/components/toggle-group';

import { useLocation } from '@/hooks/use-location';

interface PostsAccountsProps {
  post: PostData;
  onUpdate: (accountIds: Id<'accounts'>[]) => void;
}

// Published in Accounts
export function PostsAccounts({ post, onUpdate }: PostsAccountsProps) {
  const { base } = useLocation();
  const accounts = useQuery(api.accounts.list, { organizationId: post.organizationId });
  const accountIds = post.accounts.map(({ _id }) => _id); // Without the Removed Ones

  return (
    <TitledSection title="Accounts">
      {accounts?.length === 0 && (
        <FastLink href={`${base}/accounts` as Route}>
          <Button variant="outline">
            <PlusIcon />
            Connect Account
          </Button>
        </FastLink>
      )}
      <ToggleGroup
        type="multiple"
        variant="outline"
        value={accountIds}
        onValueChange={(next) => onUpdate(next as Id<'accounts'>[])}
        className="flex-wrap"
      >
        {accounts?.map((account) => (
          <ToggleGroupItem
            key={account._id}
            value={account._id}
            disabled={account.status === 'disconnected' && !accountIds.includes(account._id)}
          >
            <AccountsAvatar
              account={account}
              size="sm"
            />
            {account.name}
            <PlatformIcon
              platform={account.platform}
              className="size-3.5"
            />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </TitledSection>
  );
}

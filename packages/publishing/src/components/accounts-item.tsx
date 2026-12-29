import { PlugIcon, TrashIcon } from 'lucide-react';

import type { Account } from '@workspace/backend/schema';
import { AccountsAvatar } from '@workspace/publishing/components/accounts-avatar';
import { AccountsConnect } from '@workspace/publishing/components/accounts-connect';
import { AccountsRemove } from '@workspace/publishing/components/accounts-remove';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { StatusBadge } from '@workspace/ui/components/custom/status-badge';
import { ItemMedia } from '@workspace/ui/components/item';

export function AccountsItem({ account }: { account: Account }) {
  return (
    <ListItem
      media={
        <ItemMedia>
          <AccountsAvatar
            account={account}
            size="lg"
          />
        </ItemMedia>
      }
      title={account.name}
      description={account.username}
      actions={
        <>
          <StatusBadge
            status={account.status}
            variant={account.status === 'connected' ? 'default' : 'destructive'}
          />
          <ActionsMenu>
            <AccountsConnect
              platform={account.platform}
              organizationId={account.organizationId}
            >
              <ActionsItem
                icon={PlugIcon}
                label="Connect Again"
              />
            </AccountsConnect>
            <AccountsRemove id={account._id}>
              <ActionsItem
                icon={TrashIcon}
                label="Remove Account"
                isKeptOpen
              />
            </AccountsRemove>
          </ActionsMenu>
        </>
      }
    />
  );
}

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { AccountsConnect } from '@workspace/publishing/components/accounts-connect';
import { AccountsItem } from '@workspace/publishing/components/accounts-item';
import { platforms } from '@workspace/publishing/utils/platforms';
import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ItemGroup } from '@workspace/ui/components/item';

// Organization Only in Admins
export function AccountsSection({ organizationId }: { organizationId?: Id<'organizations'> }) {
  const { isLoaded } = useAuth();
  const accounts = useQuery(api.accounts.list, isLoaded ? { organizationId } : 'skip');

  if (!accounts) return <GenericLoader />;

  return (
    <InsetSection className="flex flex-col gap-8 overflow-y-auto">
      {platforms.map(({ value: platform, label }) => {
        const connected = accounts.filter((account) => account.platform === platform);

        return (
          <TitledSection
            key={platform}
            title={label}
            action={
              <AccountsConnect
                platform={platform}
                organizationId={organizationId}
              >
                <Button
                  variant="outline"
                  size="sm"
                >
                  <PlusIcon />
                  Connect Account
                </Button>
              </AccountsConnect>
            }
          >
            {connected.length === 0 && <EmptyText noun="accounts" />}
            <ItemGroup>
              {connected.map((account) => (
                <AccountsItem
                  key={account._id}
                  account={account}
                />
              ))}
            </ItemGroup>
          </TitledSection>
        );
      })}
    </InsetSection>
  );
}

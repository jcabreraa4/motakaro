import { useState } from 'react';

import { LinkIcon, PlusIcon } from 'lucide-react';

import { AccountRow, AccountSection } from '@workspace/auth/components/account-section';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';

interface AccountTelegramProps {
  isConnected: boolean;
  onConnect: () => Promise<unknown>;
  onDisconnect: () => Promise<unknown>;
}

export function AccountTelegram({ isConnected, onConnect, onDisconnect }: AccountTelegramProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    await (isConnected ? onDisconnect() : onConnect()).catch(showError);
    setLoading(false);
  }

  return (
    <AccountSection
      name="Connections"
      title="Connections"
      icon={LinkIcon}
    >
      <AccountRow label="Telegram">
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pr-1">
          {isConnected && <span className="truncate pl-2.5">Connected</span>}
          <Button
            variant="ghost"
            size="sm"
            disabled={loading}
            onClick={handleClick}
            className="text-[13px]"
          >
            {!isConnected && <PlusIcon />}
            {isConnected ? 'Disconnect' : 'Connect'} Telegram
          </Button>
        </div>
      </AccountRow>
    </AccountSection>
  );
}

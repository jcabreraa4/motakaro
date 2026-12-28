import { cloneElement, useState } from 'react';

import { useAction } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Account } from '@workspace/backend/schema';
import { showConvexError } from '@workspace/sentry/utils/show-error';

interface AccountsConnectProps {
  platform: Account['platform'];
  organizationId?: Id<'organizations'>;
  children: React.ReactElement<{ disabled?: boolean; onClick?: () => void }>;
}

// The Person Signs In on Another Tab, and the Account Appears Here by Itself
export function AccountsConnect({ platform, organizationId, children }: AccountsConnectProps) {
  const connectAccount = useAction(api.accounts.connect);

  const [loading, setLoading] = useState(false);

  async function handleConnect() {
    const tab = window.open('about:blank'); // Browsers Block It After Waiting
    setLoading(true);
    await connectAccount({ platform, organizationId })
      .then((url) => {
        if (url && tab) return tab.location.replace(url);
        tab?.close();
        toast.error(url ? 'Allow pop-ups first.' : 'Account already connected.');
      })
      .catch((error) => {
        tab?.close();
        showConvexError(error);
      });
    setLoading(false);
  }

  return cloneElement(children, { disabled: loading, onClick: handleConnect });
}

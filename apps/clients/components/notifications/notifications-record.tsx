import { useQuery } from 'convex/react';
import { BellIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { useNotifications } from '@/hooks/use-notifications';

export function NotificationsRecord({ id }: { id: string }) {
  const notification = useQuery(api.notifications.clientGet, { id });
  const { handleOpen } = useNotifications();

  return (
    <AgentsLoader record={notification}>
      {(notification) => (
        <AgentsRecord
          icon={BellIcon}
          title={notification.name}
          description={notification.content}
          isStarred={notification.starred}
          onOpen={() => handleOpen(notification)}
        />
      )}
    </AgentsLoader>
  );
}

import { useQuery } from 'convex/react';
import { BellIcon } from 'lucide-react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';

import { useNotifications } from '@/hooks/use-notifications';

export function NotificationsRecord({ id }: { id: string }) {
  const notifications = useQuery(api.notifications.clientList, {});
  const { handleOpen } = useNotifications();

  const notification = notifications && (notifications.find((notification) => notification._id === id) ?? null);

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

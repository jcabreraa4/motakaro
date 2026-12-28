import { useRouter } from 'next/navigation';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import { NotificationsPopover as SharedPopover } from '@workspace/notifications/components/notifications-popover';

import { useNotifications } from '@/hooks/use-notifications';

export function NotificationsPopover({ className }: { className?: string }) {
  const { push } = useRouter();
  const { isLoaded } = useAuth();
  const { handleOpen } = useNotifications();

  const notifications = useQuery(api.notifications.clientList, isLoaded ? {} : 'skip');
  const hasUnread = useQuery(api.notifications.clientCheck, isLoaded ? {} : 'skip');

  return (
    <SharedPopover
      notifications={notifications}
      hasUnread={hasUnread}
      onOpen={handleOpen}
      onViewAll={() => push('/notifications')}
      className={className}
    />
  );
}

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

  const notifications = useQuery(api.notifications.list, isLoaded ? { limit: 8 } : 'skip');

  return (
    <SharedPopover
      notifications={notifications}
      onOpen={handleOpen}
      onViewAll={() => push('/motakaro/notifications')}
      className={className}
    />
  );
}

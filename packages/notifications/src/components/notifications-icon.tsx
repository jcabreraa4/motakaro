import { BellIcon, TriangleAlertIcon } from 'lucide-react';

import type { NotificationData } from '@workspace/notifications/utils/notifications-data';
import { ItemMedia } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface NotificationsIconProps {
  notification: NotificationData;
  className?: string;
}

export function NotificationsIcon({ notification, className }: NotificationsIconProps) {
  return (
    <ItemMedia className={cn('relative size-12 rounded-md bg-muted', className)}>
      {notification.starred ? <TriangleAlertIcon className="size-5 text-yellow-500" /> : <BellIcon className="size-5 text-muted-foreground" />}
      {!notification.read && <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-motakaro ring-2 ring-background" />}
    </ItemMedia>
  );
}

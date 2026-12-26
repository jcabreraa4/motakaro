import { format } from 'date-fns';

import { NotificationsIcon } from '@workspace/notifications/components/notifications-icon';
import { NotificationsMenu } from '@workspace/notifications/components/notifications-menu';
import type { NotificationData } from '@workspace/notifications/utils/notification-data';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface NotificationsListProps<T extends NotificationData> {
  notifications: T[];
  onOpen: (notification: T) => void;
  onUpdate: (notification: T, read: boolean) => void;
}

export function NotificationsList<T extends NotificationData>({ notifications, onOpen, onUpdate }: NotificationsListProps<T>) {
  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <ItemGroup className="gap-2">
        {notifications.map((notification) => (
          <Item
            key={notification._id}
            role="listitem"
            variant="outline"
            size="sm"
            className={cn('flex-nowrap hover:bg-muted/50', notification.read && 'opacity-70')}
          >
            <button
              type="button"
              onClick={() => onOpen(notification)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
            >
              <NotificationsIcon notification={notification} />
              <ItemContent className="min-w-0">
                <ItemTitle>{notification.name || 'Untitled Notification'}</ItemTitle>
                <ItemDescription>{notification.content}</ItemDescription>
              </ItemContent>
            </button>
            <ItemActions>
              <span className="hidden text-muted-foreground select-none sm:block">{format(new Date(notification._creationTime), 'MMM dd, yyyy · HH:mm')}</span>
              <NotificationsMenu
                notification={notification}
                onOpen={() => onOpen(notification)}
                onUpdate={() => onUpdate(notification, !notification.read)}
              />
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </section>
  );
}

import { format } from 'date-fns';

import { NotificationsIcon } from '@workspace/notifications/components/notifications-icon';
import { NotificationsMenu } from '@workspace/notifications/components/notifications-menu';
import type { NotificationData } from '@workspace/notifications/utils/notifications-data';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { LoadMore, type LoadMoreProps } from '@workspace/ui/components/custom/load-more';
import { ItemGroup } from '@workspace/ui/components/item';

interface NotificationsListProps<T extends NotificationData> {
  notifications: T[];
  pages: LoadMoreProps;
  onOpen: (notification: T) => void;
  onUpdate: (notification: T, read: boolean) => void;
}

export function NotificationsList<T extends NotificationData>({ notifications, pages, onOpen, onUpdate }: NotificationsListProps<T>) {
  return (
    <section className="h-0 flex-1 overflow-y-auto">
      <ItemGroup>
        {notifications.map((notification) => (
          <ListItem
            key={notification._id}
            media={<NotificationsIcon notification={notification} />}
            title={notification.name || 'Untitled Notification'}
            description={notification.content}
            actions={
              <>
                <span className="hidden text-muted-foreground select-none sm:block">{format(new Date(notification._creationTime), 'MMM dd, yyyy · HH:mm')}</span>
                <NotificationsMenu
                  notification={notification}
                  onOpen={() => onOpen(notification)}
                  onUpdate={() => onUpdate(notification, !notification.read)}
                />
              </>
            }
            trigger={
              <button
                type="button"
                onClick={() => onOpen(notification)}
              />
            }
            className={notification.read ? 'opacity-70' : undefined}
          />
        ))}
      </ItemGroup>
      <LoadMore {...pages} />
    </section>
  );
}

import { useState } from 'react';

import { formatDistanceToNow } from 'date-fns';
import { BellIcon } from 'lucide-react';

import { NotificationsIcon } from '@workspace/notifications/components/notifications-icon';
import type { NotificationData } from '@workspace/notifications/utils/notification-data';
import { Button } from '@workspace/ui/components/button';
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from '@workspace/ui/components/popover';
import { Spinner } from '@workspace/ui/components/spinner';
import { cn } from '@workspace/ui/lib/utils';

interface NotificationsPopoverProps<T extends NotificationData> {
  notifications?: T[] | null;
  onOpen: (notification: T) => void;
  onViewAll: () => void;
  className?: string;
}

export function NotificationsPopover<T extends NotificationData>({ notifications, onOpen, onViewAll, className }: NotificationsPopoverProps<T>) {
  const [open, setOpen] = useState(false);

  const hasUnread = notifications?.some((notification) => !notification.read);

  function handleOpen(notification: T) {
    if (notification.link) setOpen(false);
    onOpen(notification);
  }

  function handleViewAll() {
    setOpen(false);
    onViewAll();
  }

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger asChild>
        <Button
          size="icon-sm"
          variant="ghost"
          className={cn('relative', className)}
        >
          <BellIcon className="size-5" />
          {hasUnread && <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />}
          <span className="sr-only">Notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-96 gap-0 rounded-lg p-0 select-none"
      >
        <PopoverHeader className="border-b px-4 py-3">
          <PopoverTitle className="flex items-center justify-between">
            Notifications
            <Button
              variant="link"
              className="h-fit p-0"
              onClick={handleViewAll}
            >
              View All
            </Button>
          </PopoverTitle>
        </PopoverHeader>
        {!notifications ? (
          <div className="flex justify-center p-4">
            <Spinner />
          </div>
        ) : notifications.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground">There are no notifications.</p>
        ) : (
          // Fits Five Whole Notifications
          <div className="max-h-85 divide-y overflow-y-auto">
            {notifications.map((notification) => (
              <button
                key={notification._id}
                type="button"
                onClick={() => handleOpen(notification)}
                className={cn('flex h-17 w-full cursor-pointer items-center gap-3 px-4 text-left text-sm hover:bg-muted/50', notification.read && 'opacity-70')}
              >
                <NotificationsIcon
                  notification={notification}
                  className="size-10"
                />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-medium">{notification.name || 'Untitled Notification'}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatDistanceToNow(new Date(notification._creationTime), { addSuffix: true })}</span>
                  </div>
                  <span className="truncate text-muted-foreground">{notification.content}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

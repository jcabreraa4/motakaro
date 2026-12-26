import { CheckCheckIcon, ExternalLinkIcon, MailIcon, MoreHorizontalIcon } from 'lucide-react';

import type { NotificationData } from '@workspace/notifications/utils/notification-data';
import { Button } from '@workspace/ui/components/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu';

interface NotificationsMenuProps {
  notification: NotificationData;
  onOpen: () => void;
  onUpdate: () => void;
}

export function NotificationsMenu({ notification, onOpen, onUpdate }: NotificationsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 cursor-pointer"
        >
          <MoreHorizontalIcon />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-fit"
      >
        {notification.link && (
          <DropdownMenuItem
            onClick={onOpen}
            className="cursor-pointer"
          >
            <ExternalLinkIcon />
            Open Link
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={onUpdate}
          className="cursor-pointer"
        >
          {notification.read ? <MailIcon /> : <CheckCheckIcon />}
          {notification.read ? 'Mark as Unread' : 'Mark as Read'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

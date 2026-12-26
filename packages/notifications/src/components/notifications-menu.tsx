import { CheckCheckIcon, ExternalLinkIcon, MailIcon } from 'lucide-react';

import type { NotificationData } from '@workspace/notifications/utils/notification-data';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';
import { DropdownMenuItem } from '@workspace/ui/components/dropdown-menu';

interface NotificationsMenuProps {
  notification: NotificationData;
  onOpen: () => void;
  onUpdate: () => void;
}

export function NotificationsMenu({ notification, onOpen, onUpdate }: NotificationsMenuProps) {
  return (
    <ActionsMenu>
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
    </ActionsMenu>
  );
}

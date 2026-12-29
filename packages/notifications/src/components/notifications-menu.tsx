import { CheckCheckIcon, ExternalLinkIcon, MailIcon } from 'lucide-react';

import type { NotificationData } from '@workspace/notifications/utils/notifications-data';
import { ActionsItem } from '@workspace/ui/components/custom/actions-item';
import { ActionsMenu } from '@workspace/ui/components/custom/actions-menu';

interface NotificationsMenuProps {
  notification: NotificationData;
  onOpen: () => void;
  onUpdate: () => void;
}

export function NotificationsMenu({ notification, onOpen, onUpdate }: NotificationsMenuProps) {
  return (
    <ActionsMenu>
      {notification.link && (
        <ActionsItem
          icon={ExternalLinkIcon}
          label="Open Link"
          onClick={onOpen}
        />
      )}
      <ActionsItem
        icon={notification.read ? MailIcon : CheckCheckIcon}
        label={notification.read ? 'Mark as Unread' : 'Mark as Read'}
        onClick={onUpdate}
      />
    </ActionsMenu>
  );
}

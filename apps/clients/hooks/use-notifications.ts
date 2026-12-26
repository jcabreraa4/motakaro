import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { useMutation } from 'convex/react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Notification } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';

export function useNotifications() {
  const { push } = useRouter();
  const updateNotification = useMutation(api.notifications.clientUpdate);
  const readNotifications = useMutation(api.notifications.clientRead);

  function handleUpdate(notification: Notification, read: boolean) {
    updateNotification({ id: notification._id, read }).catch(showError);
  }

  function handleOpen(notification: Notification) {
    if (!notification.read) handleUpdate(notification, true);
    if (notification.link?.startsWith('/')) push(notification.link as Route);
    else if (notification.link) window.open(notification.link, '_blank');
  }

  function handleRead() {
    readNotifications({})
      .then(() => toast.success('All notifications read.'))
      .catch(showError);
  }

  return { handleUpdate, handleOpen, handleRead };
}

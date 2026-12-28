'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { BellIcon, CheckCheckIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { NotificationsList } from '@workspace/notifications/components/notifications-list';
import { notificationKinds } from '@workspace/notifications/utils/notification-data';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

import { useNotifications } from '@/hooks/use-notifications';

export default function Page() {
  const { isLoaded } = useAuth();
  const { handleUpdate, handleOpen, handleRead } = useNotifications();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [typeFilter, setTypeFilter] = useParams('filter');

  const kind = findOption(notificationKinds, typeFilter);
  const { records: notifications, pages } = usePages(api.notifications.clientBrowse, isLoaded ? { search: searchFilter.trim(), kind } : 'skip');
  const hasUnread = useQuery(api.notifications.clientCheck, isLoaded ? {} : 'skip');

  return (
    <ListSection
      icon={BellIcon}
      title="Notifications"
      records={notifications}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: notificationKinds, value: typeFilter, onValueChange: setTypeFilter }}
      renderAction={(variant) =>
        variant === 'outline' && ( // Only Next to the Search
          <Button
            disabled={!hasUnread}
            variant={variant}
            className="min-w-50"
            onClick={handleRead}
          >
            <CheckCheckIcon />
            Mark All as Read
          </Button>
        )
      }
    >
      {(notifications) => (
        <NotificationsList
          notifications={notifications}
          pages={pages}
          onOpen={handleOpen}
          onUpdate={handleUpdate}
        />
      )}
    </ListSection>
  );
}

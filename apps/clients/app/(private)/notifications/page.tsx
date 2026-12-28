'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { BellIcon, CheckCheckIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { NotificationsList } from '@workspace/notifications/components/notifications-list';
import { Button } from '@workspace/ui/components/button';

import { useNotifications } from '@/hooks/use-notifications';
import { useParams } from '@/hooks/use-params';

const types = [
  { value: 'unread', label: 'Unread' },
  { value: 'important', label: 'Important' }
];

export default function Page() {
  const { isLoaded } = useAuth();
  const { handleUpdate, handleOpen, handleRead } = useNotifications();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [typeFilter, setTypeFilter] = useParams('filter');

  const notifications = useQuery(api.notifications.clientList, isLoaded ? {} : 'skip');

  const filtered = notifications?.filter((notification) => {
    const matchesSearch = matchesWords(toWords(notification.name, notification.content, notification._id), searchFilter);
    const matchesType = typeFilter === '' || (typeFilter === 'unread' ? !notification.read : notification.starred);
    return matchesSearch && matchesType;
  });

  return (
    <ListSection
      icon={BellIcon}
      title="Notifications"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: types, value: typeFilter, onValueChange: setTypeFilter }}
      renderAction={(variant) =>
        variant === 'outline' && ( // Only Next to the Search
          <Button
            disabled={!notifications?.some((notification) => !notification.read)}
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
          onOpen={handleOpen}
          onUpdate={handleUpdate}
        />
      )}
    </ListSection>
  );
}

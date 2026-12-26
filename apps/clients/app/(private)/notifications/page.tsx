'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { BellIcon, CheckCheckIcon, SearchIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { NotificationsList } from '@workspace/notifications/components/notifications-list';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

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
    const matchesSearch = searchFilter === '' || notification.name.toLowerCase().includes(searchFilter.toLowerCase()) || notification.content.toLowerCase().includes(searchFilter.toLowerCase()) || notification._id.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesType = typeFilter === '' || (typeFilter === 'unread' && notification.read === false) || (typeFilter === 'important' && notification.starred === true);
    return matchesSearch && matchesType;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <FilterSelect
          options={types}
          value={typeFilter}
          onValueChange={setTypeFilter}
          disabled={!notifications || notifications.length === 0}
        />
        <InputGroup className="flex-1">
          <InputGroupInput
            disabled={!notifications || notifications.length === 0}
            placeholder="Search..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearchFilter('');
              }
            }}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          {searchFilter && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                className="hover:bg-transparent"
                onClick={() => setSearchFilter('')}
              >
                <KbdGroup>
                  <Kbd>
                    <XIcon />
                    ESC
                  </Kbd>
                </KbdGroup>
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <Button
          disabled={!notifications?.some((notification) => !notification.read)}
          variant="outline"
          className="min-w-50"
          onClick={handleRead}
        >
          <CheckCheckIcon />
          Mark All as Read
        </Button>
      </section>
      {!notifications ? (
        <GenericLoader />
      ) : notifications.length === 0 ? (
        <EmptySection
          icon={BellIcon}
          title="No Notifications Available"
          description="There are currently no notifications available."
        />
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={BellIcon}
          title="No Notifications Found"
          description="No notifications match your search criteria."
        />
      ) : (
        <NotificationsList
          notifications={filtered || []}
          onOpen={handleOpen}
          onUpdate={handleUpdate}
        />
      )}
    </InsetSection>
  );
}

'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { SearchIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { NotificationsLoader } from '@/components/notifications/notifications-loader';
import { NotificationsTable } from '@/components/notifications/notifications-table';
import { useParams } from '@/hooks/use-params';

const types = [
  { value: 'unread', label: 'Unread' },
  { value: 'important', label: 'Important' }
];

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [typeFilter, setTypeFilter] = useParams('filter');

  const notifications = useQuery(api.notifications.clientList, isLoaded ? {} : 'skip');

  const filtered = notifications?.filter((file) => {
    const matchesSearch = searchFilter === '' || file.name.toLowerCase().includes(searchFilter.toLowerCase()) || file.content.toLowerCase().includes(searchFilter.toLowerCase()) || file._id.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesType = typeFilter === '' || (typeFilter === 'unread' && file.read === false) || (typeFilter === 'important' && file.starred === true);
    return matchesSearch && matchesType;
  });

  return (
    <InsetSection className="flex justify-center">
      <div className="flex w-full max-w-5xl flex-col gap-5">
        <div className="hidden h-9 items-center lg:flex">
          <h2 className="text-2xl font-semibold select-none">Notifications</h2>
        </div>
        <section className="flex flex-col gap-3 lg:flex-row lg:gap-5">
          <InputGroup>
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
          <FilterSelect
            options={types}
            value={typeFilter}
            onValueChange={setTypeFilter}
            disabled={!notifications || notifications.length === 0}
            className="flex w-full lg:max-w-50"
          />
        </section>
        {!notifications ? (
          <NotificationsLoader />
        ) : notifications.length === 0 ? (
          <div className="rounded-md border bg-sidebar p-5 select-none">
            <p className="font-medium">There are no notifications!</p>
          </div>
        ) : filtered?.length === 0 ? (
          <div className="rounded-md border bg-sidebar p-5 select-none">
            <p className="font-medium">No notifications match your search criteria.</p>
          </div>
        ) : (
          <NotificationsTable notifications={filtered || []} />
        )}
      </div>
    </InsetSection>
  );
}

'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ListTodoIcon, SearchIcon, XIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { taskStatuses } from '@workspace/tasks/utils/task-data';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@workspace/ui/components/input-group';
import { Kbd, KbdGroup } from '@workspace/ui/components/kbd';

import { TasksList } from '@/components/tasks/tasks-list';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const tasks = useQuery(api.tasks.clientList, isLoaded ? {} : 'skip');

  const filtered = tasks?.filter((task) => {
    const matchesSearch = searchFilter === '' || task.name.toLowerCase().includes(searchFilter.toLowerCase()) || task._id.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === '' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <InsetSection className="flex flex-col gap-3 md:gap-4">
      <section className="flex flex-col gap-3 lg:flex-row lg:gap-4">
        <FilterSelect
          options={taskStatuses}
          value={statusFilter}
          onValueChange={setStatusFilter}
          disabled={!tasks || tasks.length === 0}
        />
        <InputGroup className="flex-1">
          <InputGroupInput
            disabled={!tasks || tasks.length === 0}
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
      </section>
      {!tasks ? (
        <GenericLoader />
      ) : tasks.length === 0 ? (
        <EmptySection
          icon={ListTodoIcon}
          title="No Tasks Available"
          description="There are currently no tasks available."
        />
      ) : filtered?.length === 0 ? (
        <EmptySection
          icon={ListTodoIcon}
          title="No Tasks Found"
          description="No tasks match your search criteria."
        />
      ) : (
        <TasksList tasks={filtered || []} />
      )}
    </InsetSection>
  );
}

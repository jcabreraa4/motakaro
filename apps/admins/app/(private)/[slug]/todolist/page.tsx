'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ListTodoIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { InsetSection } from '@workspace/layout/components/inset-section';
import { taskStatuses } from '@workspace/tasks/utils/task-data';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { FilterSelect } from '@workspace/ui/components/custom/filter-select';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';
import { SearchInput } from '@workspace/ui/components/custom/search-input';

import { TasksCreate } from '@/components/tasks/tasks-create';
import { TasksList } from '@/components/tasks/tasks-list';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const tasks = useQuery(api.tasks.list, isLoaded ? { organizationId } : 'skip');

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
        <SearchInput
          disabled={!tasks || tasks.length === 0}
          value={searchFilter}
          onValueChange={setSearchFilter}
        />
        <TasksCreate organizationId={organizationId}>
          <Button
            variant="outline"
            className="min-w-50"
          >
            <PlusIcon />
            Create Task
          </Button>
        </TasksCreate>
      </section>
      {!tasks ? (
        <GenericLoader />
      ) : tasks.length === 0 ? (
        <EmptySection
          icon={ListTodoIcon}
          title="No Tasks Available"
          description="There are currently no tasks available."
        >
          <TasksCreate organizationId={organizationId}>
            <Button className="min-w-50">
              <PlusIcon />
              Create Task
            </Button>
          </TasksCreate>
        </EmptySection>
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

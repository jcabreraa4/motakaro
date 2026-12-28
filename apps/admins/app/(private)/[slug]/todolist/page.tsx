'use client';

import { useAuth } from '@clerk/nextjs';
import { ListTodoIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { taskStatuses } from '@workspace/tasks/utils/task-data';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

import { TasksCreate } from '@/components/tasks/tasks-create';
import { TasksTable } from '@/components/tasks/tasks-table';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { isLoaded } = useAuth();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const status = findOption(taskStatuses, statusFilter);
  const { records: tasks, pages } = usePages(api.tasks.browse, isLoaded ? { organizationId, search: searchFilter.trim(), status } : 'skip');

  return (
    <ListSection
      icon={ListTodoIcon}
      title="Tasks"
      records={tasks}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: taskStatuses, value: statusFilter, onValueChange: setStatusFilter }}
      renderAction={(variant) => (
        <TasksCreate organizationId={organizationId}>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Create Task
          </Button>
        </TasksCreate>
      )}
    >
      {(tasks) => (
        <TasksTable
          tasks={tasks}
          pages={pages}
        />
      )}
    </ListSection>
  );
}

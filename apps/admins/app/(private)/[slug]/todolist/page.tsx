'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ListTodoIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { taskStatuses } from '@workspace/tasks/utils/task-data';
import { Button } from '@workspace/ui/components/button';

import { TasksCreate } from '@/components/tasks/tasks-create';
import { TasksTable } from '@/components/tasks/tasks-table';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

export default function Page() {
  const { isLoaded } = useAuth();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const tasks = useQuery(api.tasks.list, isLoaded ? { organizationId } : 'skip');

  const filtered = tasks?.filter((task) => {
    const matchesSearch = matchesWords(toWords(task.name, task._id), searchFilter);
    const matchesStatus = statusFilter === '' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <ListSection
      icon={ListTodoIcon}
      title="Tasks"
      records={filtered}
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
      {(tasks) => <TasksTable tasks={tasks} />}
    </ListSection>
  );
}

'use client';

import { ListTodoIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { tasksStatuses } from '@workspace/tasks/utils/tasks-data';
import { findOption } from '@workspace/ui/lib/find-option';

import { TasksTable } from '@/components/tasks/tasks-table';

export default function Page() {
  const [searchFilter, setSearchFilter] = useParams('search');
  const [statusFilter, setStatusFilter] = useParams('status');

  const status = findOption(tasksStatuses, statusFilter);
  const { records: tasks, pages } = usePages(api.tasks.clientBrowse, { search: searchFilter.trim(), status });

  return (
    <ListSection
      icon={ListTodoIcon}
      title="Tasks"
      records={tasks}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: tasksStatuses, value: statusFilter, onValueChange: setStatusFilter }}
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

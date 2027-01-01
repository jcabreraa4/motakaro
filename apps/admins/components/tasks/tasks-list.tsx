import { useQuery } from 'convex/react';
import { PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import type { Person } from '@workspace/backend/schema';
import { TasksGroup } from '@workspace/tasks/components/tasks-group';
import { sortTasks } from '@workspace/tasks/utils/sort-tasks';
import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';

import { TasksAssignees } from '@/components/tasks/tasks-assignees';
import { TasksCreate } from '@/components/tasks/tasks-create';
import { TasksMenu } from '@/components/tasks/tasks-menu';
import { TasksOpener } from '@/components/tasks/tasks-opener';

// Open Tasks of a Prospect
export function TasksList({ person }: { person: Person }) {
  const tasks = useQuery(api.tasks.list, { personId: person._id });

  const action = (
    <TasksCreate
      personId={person._id}
      organizationId={person.organizationId}
    >
      <Button
        variant="ghost"
        size="sm"
      >
        <PlusIcon />
        Create Task
      </Button>
    </TasksCreate>
  );

  if (!tasks?.length) {
    return (
      <TitledSection
        title="Tasks"
        action={action}
      >
        {tasks && <EmptyText noun="open tasks" />}
      </TitledSection>
    );
  }

  return (
    <TasksOpener tasks={tasks}>
      {(onOpen) => (
        <TasksGroup
          title="Tasks"
          action={action}
          tasks={sortTasks(tasks)}
          isStarred={(task) => task.starred}
          hasLate
          onOpen={onOpen}
          renderDescription={(task) => <TasksAssignees task={task} />}
          renderMenu={(task) => (
            <TasksMenu
              task={task}
              onUpdate={() => onOpen(task)}
            />
          )}
        />
      )}
    </TasksOpener>
  );
}

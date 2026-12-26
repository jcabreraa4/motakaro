import { useState } from 'react';

import { useMutation } from 'convex/react';
import { PlusIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@workspace/ui/components/sheet';

import { TasksFields, emptyTask } from '@/components/tasks/tasks-fields';

interface TasksCreateProps {
  organizationId?: Id<'organizations'>;
  children: React.ReactNode;
}

export function TasksCreate({ organizationId, children }: TasksCreateProps) {
  const createTask = useMutation(api.tasks.create);

  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState(emptyTask);

  function handleCreate() {
    createTask({ name: info.name, note: info.note, starred: info.starred === 'true', status: info.status, due: info.due || undefined, adminId: (info.adminId as Id<'admins'>) || undefined, clientVisible: info.clientVisible === 'true', clientStarred: info.clientStarred === 'true', organizationId })
      .then(() => {
        setOpen(false);
        toast.success('Task created successfully.');
        setInfo(emptyTask);
      })
      .catch(showError);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Create Task</SheetTitle>
          <SheetDescription className="md:hidden">Specify task information.</SheetDescription>
          <SheetDescription className="hidden md:block">Specify new task&apos;s information.</SheetDescription>
        </SheetHeader>
        <TasksFields
          info={info}
          setInfo={setInfo}
          hasClients={!!organizationId}
        />
        <SheetFooter>
          <Button onClick={handleCreate}>
            <PlusIcon />
            Create Task
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

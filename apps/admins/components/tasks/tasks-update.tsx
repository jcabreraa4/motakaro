import { useState } from 'react';

import { useMutation } from 'convex/react';
import { RotateCcwIcon, SaveIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Task } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Button } from '@workspace/ui/components/button';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@workspace/ui/components/sheet';

import { TasksFields } from '@/components/tasks/tasks-fields';

interface TasksUpdateProps {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Opened From the Row and From Its Menu
export function TasksUpdate({ task, open, onOpenChange }: TasksUpdateProps) {
  const updateTask = useMutation(api.tasks.update);

  const original = { name: task.name, note: task.note, starred: task.starred.toString(), status: task.status, due: task.due ?? '', adminId: task.adminId ?? '', clientVisible: task.clientVisible.toString(), clientStarred: task.clientStarred.toString() };

  const [info, setInfo] = useState(original);

  function handleUpdate() {
    updateTask({ id: task._id, name: info.name, note: info.note, starred: info.starred === 'true', status: info.status, due: info.due || null, adminId: (info.adminId as Id<'admins'>) || null, clientVisible: info.clientVisible === 'true', clientStarred: info.clientStarred === 'true' })
      .then(() => {
        onOpenChange(false);
        toast.success('Task updated successfully.');
      })
      .catch(showError);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Update Task</SheetTitle>
          <SheetDescription className="md:hidden">Update task information.</SheetDescription>
          <SheetDescription className="hidden md:block">Update selected task&apos;s information.</SheetDescription>
        </SheetHeader>
        <TasksFields
          info={info}
          setInfo={setInfo}
          original={original}
          hasClients={!!task.organizationId}
        />
        <SheetFooter>
          <Button
            disabled={JSON.stringify(info) === JSON.stringify(original)}
            variant="outline"
            className="hidden xl:flex"
            onClick={() => setInfo(original)}
          >
            <RotateCcwIcon />
            Clear Changes
          </Button>
          <Button onClick={handleUpdate}>
            <SaveIcon />
            Update Task
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

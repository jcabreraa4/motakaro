import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Task } from '@workspace/backend/schema';
import { MainFields } from '@workspace/layout/components/main-fields';
import { tasksStatuses } from '@workspace/tasks/utils/tasks-data';
import { DateSelect } from '@workspace/ui/components/custom/date-select';
import { SelectField } from '@workspace/ui/components/custom/select-field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { AdminsSelect } from '@/components/admins/admins-select';

export const emptyTask = { name: '', note: '', starred: false, status: 'pending' as Task['status'], due: '', adminIds: [] as Id<'admins'>[], clientVisible: false, clientStarred: false };

export type TaskInfo = typeof emptyTask;

interface TasksFieldsProps {
  info: TaskInfo;
  setInfo: (info: TaskInfo) => void;
  original?: TaskInfo; // Marks the Changes
}

// Shared by Create and Update
export function TasksFields({ info, setInfo, original = info }: TasksFieldsProps) {
  function getBorder(key: keyof TaskInfo) {
    return info[key].toString() !== original[key].toString() && 'border-red-500';
  }

  return (
    <>
      <MainFields
        noun="Task"
        info={info}
        setInfo={setInfo}
        original={original}
      />
      <Separator />
      <SelectField
        label="Status"
        options={tasksStatuses}
        value={info.status}
        onValueChange={(status) => setInfo({ ...info, status })}
        isChanged={info.status !== original.status}
      />
      <div className="flex flex-col gap-2">
        <Label htmlFor="due">Due</Label>
        <DateSelect
          id="due"
          value={info.due}
          onValueChange={(value) => setInfo({ ...info, due: value })}
          className={cn(getBorder('due'))}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="assignees">Assignees</Label>
        <AdminsSelect
          id="assignees"
          value={info.adminIds}
          onValueChange={(value) => setInfo({ ...info, adminIds: value })}
          className={cn(getBorder('adminIds'))}
        />
      </div>
    </>
  );
}

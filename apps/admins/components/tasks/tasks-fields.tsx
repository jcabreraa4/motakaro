import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Task } from '@workspace/backend/schema';
import { taskStatuses } from '@workspace/tasks/utils/task-data';
import { DateSelect } from '@workspace/ui/components/custom/date-select';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { Separator } from '@workspace/ui/components/separator';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

import { AdminsSelect } from '@/components/admins/admins-select';

export const emptyTask = { name: '', note: '', starred: 'false', status: 'pending' as Task['status'], due: '', adminIds: [] as Id<'admins'>[], clientVisible: 'false', clientStarred: 'false' };

export type TaskInfo = typeof emptyTask;

interface BooleanSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}

function BooleanSelect({ value, onValueChange, className }: BooleanSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={onValueChange}
    >
      <SelectTrigger className={cn('w-full', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectItem value="true">True</SelectItem>
          <SelectItem value="false">False</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

interface TasksFieldsProps {
  info: TaskInfo;
  setInfo: (info: TaskInfo) => void;
  original?: TaskInfo; // Marks the Changes
  hasClients: boolean;
}

// Shared by Create and Update
export function TasksFields({ info, setInfo, original = info, hasClients }: TasksFieldsProps) {
  function getBorder(key: keyof TaskInfo) {
    return info[key].toString() !== original[key].toString() && 'border-red-500';
  }

  return (
    <div className="grid flex-1 auto-rows-min gap-4 overflow-y-auto px-4 lg:gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="Untitled Task"
          value={info.name}
          onChange={(e) => setInfo({ ...info, name: e.target.value })}
          className={cn(getBorder('name'))}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="note">Note</Label>
        <Textarea
          id="note"
          value={info.note}
          onChange={(e) => setInfo({ ...info, note: e.target.value })}
          className={cn('h-20', getBorder('note'))}
        />
      </div>
      <div className="hidden flex-col gap-2 xl:flex">
        <Label>Starred</Label>
        <BooleanSelect
          value={info.starred}
          onValueChange={(value) => setInfo({ ...info, starred: value })}
          className={cn(getBorder('starred'))}
        />
      </div>
      <Separator />
      <div className="flex flex-col gap-2">
        <Label>Status</Label>
        <Select
          value={info.status}
          onValueChange={(value) => setInfo({ ...info, status: value as Task['status'] })}
        >
          <SelectTrigger className={cn('w-full', getBorder('status'))}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {taskStatuses.map((status) => (
                <SelectItem
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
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
      {hasClients && (
        <>
          <div className="flex flex-col gap-2">
            <Label>Clients Visible</Label>
            <BooleanSelect
              value={info.clientVisible}
              onValueChange={(value) => setInfo({ ...info, clientVisible: value })}
              className={cn(getBorder('clientVisible'))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Clients Starred</Label>
            <BooleanSelect
              value={info.clientStarred}
              onValueChange={(value) => setInfo({ ...info, clientStarred: value })}
              className={cn(getBorder('clientStarred'))}
            />
          </div>
        </>
      )}
    </div>
  );
}

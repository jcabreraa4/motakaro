import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Task } from '@workspace/backend/schema';
import { tasksStatuses } from '@workspace/tasks/utils/tasks-data';
import { DateSelect } from '@workspace/ui/components/custom/date-select';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@workspace/ui/components/select';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

import { AdminsSelect } from '@/components/admins/admins-select';

export const emptyTask = { name: '', note: '', starred: false, status: 'pending' as Task['status'], due: '', adminIds: [] as Id<'admins'>[], clientVisible: false, clientStarred: false };

export type TaskInfo = typeof emptyTask;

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
    <>
      <TextField
        label="Name"
        placeholder="Untitled Task"
        value={info.name}
        onValueChange={(name) => setInfo({ ...info, name })}
        isChanged={info.name !== original.name}
      />
      <TextField
        label="Note"
        value={info.note}
        onValueChange={(note) => setInfo({ ...info, note })}
        isChanged={info.note !== original.note}
        isMultiline
      />
      <SwitchField
        label="Starred"
        checked={info.starred}
        onCheckedChange={(starred) => setInfo({ ...info, starred })}
        isChanged={info.starred !== original.starred}
        className="hidden xl:flex"
      />
      <Separator className="hidden xl:flex" />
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
              {tasksStatuses.map((status) => (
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
          <Separator className="hidden xl:flex" />
          <SwitchField
            label="Clients Visible"
            checked={info.clientVisible}
            onCheckedChange={(clientVisible) => setInfo({ ...info, clientVisible })}
            isChanged={info.clientVisible !== original.clientVisible}
            className="hidden xl:flex"
          />
          <SwitchField
            label="Clients Starred"
            checked={info.clientStarred}
            onCheckedChange={(clientStarred) => setInfo({ ...info, clientStarred })}
            isChanged={info.clientStarred !== original.clientStarred}
            className="hidden xl:flex"
          />
        </>
      )}
    </>
  );
}

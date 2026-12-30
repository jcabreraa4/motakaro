import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Person } from '@workspace/backend/schema';
import { CompaniesSelect } from '@workspace/crm/components/companies-select';
import { StatusSelect } from '@workspace/crm/components/status-select';
import { type CompanyOption, personFields } from '@workspace/crm/utils/people-data';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

export const emptyPerson = { name: '', surname: '', note: '', starred: false, status: 'new' as Person['status'], company: null as CompanyOption | null, role: '', email: '', phone: '', linkedin: '' };

export type PersonInfo = typeof emptyPerson;

const nameFields = [
  { key: 'name', label: 'Name', placeholder: 'John' },
  { key: 'surname', label: 'Surname', placeholder: 'Doe' }
] as const;

interface PeopleFieldsProps {
  info: PersonInfo;
  setInfo: (info: PersonInfo) => void;
  original?: PersonInfo; // Marks the Changes
  organizationId?: Id<'organizations'>;
}

// Shared by Create and Update
export function PeopleFields({ info, setInfo, original = info, organizationId }: PeopleFieldsProps) {
  return (
    <>
      <div className="flex gap-3">
        {nameFields.map(({ key, label, placeholder }) => (
          <TextField
            key={key}
            label={label}
            placeholder={placeholder}
            value={info[key]}
            onValueChange={(value) => setInfo({ ...info, [key]: value })}
            isChanged={info[key] !== original[key]}
            className="flex-1"
          />
        ))}
      </div>
      <TextField
        label="Note"
        value={info.note}
        onValueChange={(note) => setInfo({ ...info, note })}
        isChanged={info.note !== original.note}
        isMultiline
        className="hidden xl:flex"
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
        <StatusSelect
          value={info.status}
          onValueChange={(status) => setInfo({ ...info, status })}
          className={cn('w-full', info.status !== original.status && 'border-red-500')}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="company">Company</Label>
        <CompaniesSelect
          id="company"
          organizationId={organizationId}
          value={info.company}
          onValueChange={(company) => setInfo({ ...info, company })}
          className={cn(info.company?._id !== original.company?._id && 'border-red-500')}
        />
      </div>
      {personFields.map(({ key, label, placeholder }) => (
        <TextField
          key={key}
          label={label}
          placeholder={placeholder}
          value={info[key]}
          onValueChange={(value) => setInfo({ ...info, [key]: value })}
          isChanged={info[key] !== original[key]}
        />
      ))}
    </>
  );
}

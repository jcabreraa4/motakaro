import type { Id } from '@workspace/backend/_generated/dataModel';
import type { Person } from '@workspace/backend/schema';
import { CompaniesSelect } from '@workspace/crm/components/companies-select';
import { type CompanyOption, parseValue, peopleSources, peopleStatuses, personFields } from '@workspace/crm/utils/people-data';
import { NoteField } from '@workspace/tiptap/components/note-field';
import { SelectField } from '@workspace/ui/components/custom/select-field';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Label } from '@workspace/ui/components/label';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

export const emptyPerson = { name: '', surname: '', note: '', starred: false, status: 'new' as Person['status'], company: null as CompanyOption | null, role: '', email: '', phone: '', linkedin: '', source: 'none' as (typeof peopleSources)[number]['value'], value: '', lostReason: '' };

export type PersonInfo = typeof emptyPerson;

export function isPersonValid({ name, value }: PersonInfo) {
  return !!name.trim() && parseValue(value) !== undefined;
}

// For the Backend
export function toPersonData({ company, source, value, ...info }: PersonInfo) {
  return { ...info, companyId: company?._id, source: source === 'none' ? null : source, value: parseValue(value) };
}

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
      <NoteField
        value={info.note}
        onValueChange={(note) => setInfo({ ...info, note })}
        isChanged={info.note !== original.note}
      />
      <SwitchField
        label="Starred"
        checked={info.starred}
        onCheckedChange={(starred) => setInfo({ ...info, starred })}
        isChanged={info.starred !== original.starred}
        className="hidden xl:flex"
      />
      <Separator />
      <SelectField
        label="Status"
        options={peopleStatuses}
        value={info.status}
        onValueChange={(status) => setInfo({ ...info, status })}
        isChanged={info.status !== original.status}
      />
      {info.status === 'lost' && (
        <TextField
          label="Reason"
          placeholder="Too expensive"
          value={info.lostReason}
          onValueChange={(lostReason) => setInfo({ ...info, lostReason })}
          isChanged={info.lostReason !== original.lostReason}
        />
      )}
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
      {personFields.map(({ key, label, placeholder, isMain }) => (
        <TextField
          key={key}
          label={label}
          placeholder={placeholder}
          value={info[key]}
          onValueChange={(value) => setInfo({ ...info, [key]: value })}
          isChanged={info[key] !== original[key]}
          className={cn(!isMain && 'hidden xl:flex')}
        />
      ))}
      <SelectField
        label="Source"
        options={peopleSources}
        value={info.source}
        onValueChange={(source) => setInfo({ ...info, source })}
        isChanged={info.source !== original.source}
        className="hidden xl:flex"
      />
      <TextField
        label="Value"
        placeholder="5,000"
        value={info.value}
        onValueChange={(value) => setInfo({ ...info, value })}
        isChanged={info.value !== original.value}
        className="hidden xl:flex"
      />
    </>
  );
}

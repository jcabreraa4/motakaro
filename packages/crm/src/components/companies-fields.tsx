import { companyFields } from '@workspace/crm/utils/companies-data';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Separator } from '@workspace/ui/components/separator';

export const emptyCompany = { name: '', note: '', starred: false, website: '', industry: '', size: '', country: '', phone: '', linkedin: '' };

export type CompanyInfo = typeof emptyCompany;

interface CompaniesFieldsProps {
  info: CompanyInfo;
  setInfo: (info: CompanyInfo) => void;
  original?: CompanyInfo; // Marks the Changes
}

// Shared by Create and Update
export function CompaniesFields({ info, setInfo, original = info }: CompaniesFieldsProps) {
  return (
    <>
      <TextField
        label="Name"
        placeholder="Untitled Company"
        value={info.name}
        onValueChange={(name) => setInfo({ ...info, name })}
        isChanged={info.name !== original.name}
      />
      <TextField
        label="Note"
        value={info.note}
        onValueChange={(note) => setInfo({ ...info, note })}
        isChanged={info.note !== original.note}
        multiline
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
      {companyFields.map(({ key, label, placeholder }) => (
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

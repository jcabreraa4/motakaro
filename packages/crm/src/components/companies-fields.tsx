import { SummaryField } from '@workspace/crm/components/summary-field';
import { companyFields } from '@workspace/crm/utils/companies-data';
import { SwitchField } from '@workspace/ui/components/custom/switch-field';
import { TextField } from '@workspace/ui/components/custom/text-field';
import { Separator } from '@workspace/ui/components/separator';
import { cn } from '@workspace/ui/lib/utils';

export const emptyCompany = { name: '', note: '', starred: false, website: '', industry: '', size: '', country: '', phone: '', linkedin: '' };

export type CompanyInfo = typeof emptyCompany;

interface CompaniesFieldsProps {
  info: CompanyInfo;
  setInfo: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  original?: CompanyInfo; // Only in Update
}

// Shared by Create and Update
export function CompaniesFields({ info, setInfo, original }: CompaniesFieldsProps) {
  function isChanged(field: keyof CompanyInfo) {
    return !!original && info[field] !== original[field];
  }

  return (
    <>
      <TextField
        label="Name"
        placeholder="Untitled Company"
        value={info.name}
        onValueChange={(name) => setInfo({ ...info, name })}
        isChanged={isChanged('name')}
      />
      <SummaryField
        value={info.note}
        onValueChange={(note) => setInfo((info) => ({ ...info, note }))} // The Summary Arrives Later
        isChanged={isChanged('note')}
        website={original && info.website}
      />
      <SwitchField
        label="Starred"
        checked={info.starred}
        onCheckedChange={(starred) => setInfo({ ...info, starred })}
        isChanged={isChanged('starred')}
        className="hidden xl:flex"
      />
      <Separator />
      {companyFields.map(({ key, label, placeholder, isMain }) => (
        <TextField
          key={key}
          label={label}
          placeholder={placeholder}
          value={info[key]}
          onValueChange={(value) => setInfo({ ...info, [key]: value })}
          isChanged={isChanged(key)}
          className={cn(!isMain && 'hidden xl:flex')}
        />
      ))}
    </>
  );
}

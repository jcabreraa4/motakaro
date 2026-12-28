import type { Company, Person } from '@workspace/backend/schema';
import type { Option } from '@workspace/ui/lib/find-option';

export const peopleStatuses: Option<Person['status']>[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'interested', label: 'Interested' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' }
];

export const personFields = [
  { key: 'role', label: 'Role', placeholder: 'Head of Sales' },
  { key: 'email', label: 'Email', placeholder: 'm@example.com' },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567' },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username' }
] as const;

export type CompanyOption = Pick<Company, '_id' | 'name'>;

export function getPersonName({ name, surname }: Pick<Person, 'name' | 'surname'>) {
  return `${name} ${surname}`.trim() || 'Untitled Person';
}

export function getPersonCompany({ companyId, company }: Person): CompanyOption | null {
  return companyId ? { _id: companyId, name: company ?? '' } : null;
}

import type { Company, Person } from '@workspace/backend/schema';
import type { ImportField } from '@workspace/crm/utils/read-csv';
import type { Option } from '@workspace/ui/lib/find-option';

export const peopleStatuses: Option<Person['status']>[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'interested', label: 'Interested' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' }
];

export const peopleSources: Option<NonNullable<Person['source']> | 'none'>[] = [
  { value: 'none', label: 'None' },
  { value: 'website', label: 'Website' },
  { value: 'outbound', label: 'Outbound' },
  { value: 'social', label: 'Social' },
  { value: 'referral', label: 'Referral' },
  { value: 'event', label: 'Event' }
];

// Main Ones on Mobile
export const personFields = [
  { key: 'role', label: 'Role', placeholder: 'Head of Sales', isMain: true },
  { key: 'email', label: 'Email', placeholder: 'm@example.com', isMain: true },
  { key: 'phone', label: 'Phone', placeholder: '+1 (555) 123-4567', isMain: true },
  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/username', isMain: false }
] as const;

export const personColumns = [
  { key: 'name', label: 'Name', names: ['first name', 'nombre', 'name', 'full name'] },
  { key: 'surname', label: 'Surname', names: ['last name', 'surname', 'apellidos', 'apellido'] },
  { key: 'company', label: 'Company', names: ['company', 'company name', 'empresa', 'compania', 'organization'] },
  { key: 'website', label: 'Website', names: ['company website', 'website', 'company domain', 'domain', 'web', 'dominio'] },
  { key: 'role', label: 'Role', names: ['role', 'title', 'job title', 'position', 'headline', 'cargo', 'puesto'] },
  { key: 'email', label: 'Email', names: ['email', 'work email', 'email address', 'e mail', 'correo', 'mail'] },
  { key: 'phone', label: 'Phone', names: ['phone', 'phone number', 'mobile', 'telefono', 'movil'] },
  { key: 'linkedin', label: 'LinkedIn', names: ['linkedin', 'linkedin url', 'person linkedin url', 'profile url'] },
  { key: 'note', label: 'Note', names: ['note', 'notes', 'nota', 'notas'] }
] as const satisfies ImportField[];

// What FullEnrich Finds
export const contactOptions = [
  { field: 'email', label: 'Email' },
  { field: 'phone', label: 'Phone' }
] as const;

export type ContactField = (typeof contactOptions)[number]['field'];

export type CompanyOption = Pick<Company, '_id' | 'name'>;

export function getPersonName({ name, surname }: Pick<Person, 'name' | 'surname'>) {
  return `${name} ${surname}`.trim() || 'Untitled Prospect';
}

export function getPersonCompany({ companyId, company }: Person): CompanyOption | null {
  return companyId ? { _id: companyId, name: company ?? '' } : null;
}

// Whole Numbers in the Currency of the Organization
export function formatValue(value?: number) {
  return value === undefined ? '' : new Intl.NumberFormat('en-US').format(value);
}

// Null When Empty and Undefined When Wrong
export function parseValue(text: string) {
  if (!text.trim()) return null;
  if (!/^[\d.,\s$€]*\d[\d.,\s$€]*$/.test(text)) return undefined;
  return Number(
    text
      .replace(/[\s$€]/g, '')
      .replace(/[.,]\d{1,2}$/, '')
      .replace(/\D/g, '')
  );
}
